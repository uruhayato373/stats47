import {
  generateContentText,
  type GeminiTokenUsage,
} from "./gemini-text-client";
import { REGIONS, fetchPrefectures } from "@stats47/area";
import { formatRankingValue, type RankingValueDisplay } from "@stats47/ranking";
import { GEMINI_CRITIC_RESPONSE_SCHEMA } from "./gemini-content-schemas";

interface GeminiCriticIssue {
  section: "faq" | "regionalAnalysis" | "insights" | "overall";
  severity: "BLOCK" | "MAJOR" | "MINOR";
  message: string;
}

export interface GeminiCriticVerdict {
  verdict: "PASS" | "REVISE";
  issues: GeminiCriticIssue[];
  attempts: number;
  usage: GeminiTokenUsage;
}

/** 照合表に使う観測値の行 (生成の入力と同じ。県別解説は生成しないので、ここから順位と値を渡す) */
export interface CriticObservedRow {
  areaName: string;
  rank: number;
  value: number;
}

function buildCandidateConsistencyTable(
  observed: readonly CriticObservedRow[] | undefined,
  display?: RankingValueDisplay | null,
): string {
  if (!observed || observed.length === 0) return "";
  // 生成のプロンプトと同じ表示単位で書く。元の単位のままだと「15,450億円」を 1544976077 と違うとして差し戻す
  const shown = (value: number) =>
    display ? `${formatRankingValue(value, display.precision, display.factor)}${display.unit}` : `${value}`;

  const prefectures = fetchPrefectures();
  const nameToCode = new Map(
    prefectures.map((prefecture) => [prefecture.prefName, prefecture.prefCode]),
  );
  const codeToRegion = new Map<string, string>();
  for (const region of REGIONS) {
    for (const code of region.prefectures) codeToRegion.set(code, region.regionName);
  }
  const rows = observed
    .map((item) => ({ areaName: item.areaName, rank: Number(item.rank), value: Number(item.value) }))
    .filter(
      (item) =>
        item.areaName.length > 0 && Number.isFinite(item.rank) && Number.isFinite(item.value),
    );
  const rowsByRegion = new Map<string, typeof rows>();
  for (const row of rows) {
    const code = nameToCode.get(row.areaName);
    const regionName = codeToRegion.get(code ?? "") ?? "地方区分なし";
    rowsByRegion.set(regionName, [...(rowsByRegion.get(regionName) ?? []), row]);
  }
  for (const [regionName, regionRows] of rowsByRegion) {
    rowsByRegion.set(regionName, [...regionRows].sort((a, b) => a.rank - b.rank));
  }
  const values = rows.map((row) => row.value);
  const average = values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
  const above = values.filter((value) => value > average).length;
  const below = values.filter((value) => value < average).length;
  const ranked = [...rows].sort((a, b) => a.rank - b.rank);
  const topFiveSum = ranked.slice(0, 5).reduce((sum, row) => sum + row.value, 0);
  const total = values.reduce((sum, value) => sum + value, 0);
  const topFiveShare = total > 0 ? (topFiveSum / total) * 100 : null;
  const summary =
    `- 観測値から算出した都道府県の単純平均=${shown(average)}; 平均より上=${above}県; 平均より下=${below}県\n` +
    `- rank順の先頭5件合計=${shown(topFiveSum)}; 全値合計=${shown(total)}; 構成比=${topFiveShare ?? "算出対象外"}％`;
  const detail = rows
    .sort((a, b) => a.rank - b.rank)
    .map((row) => {
      const code = nameToCode.get(row.areaName);
      const regionName = codeToRegion.get(code ?? "") ?? "地方区分なし";
      const regionRows = rowsByRegion.get(regionName) ?? [];
      const localPosition = regionRows.findIndex((candidateRow) => candidateRow.areaName === row.areaName) + 1;
      const tieCount = rows.filter((candidateRow) => candidateRow.rank === row.rank).length;
      return `- ${row.areaName}: rank=${row.rank}, value=${shown(row.value)}, 同順位${tieCount}県, ${regionName}内${localPosition}/${regionRows.length}番手`;
    })
    .join("\n");
  return `${summary}\n${detail}`;
}

export function buildGeminiCriticPrompt(
  rankingKey: string,
  candidate: unknown,
  observed?: readonly CriticObservedRow[],
  display?: RankingValueDisplay | null,
  facts?: string,
): string {
  const codeToName = new Map(
    fetchPrefectures().map((prefecture) => [prefecture.prefCode, prefecture.prefName]),
  );
  const regionMap = REGIONS.map(
    (region) =>
      `- ${region.regionName}: ${region.prefectures
        .map((code) => codeToName.get(code) ?? code)
        .join("、")}`,
  ).join("\n");
  const consistencyTable = buildCandidateConsistencyTable(observed, display);
  return `あなたはランキングページ解説の独立レビュアーです。生成者とは別コンテキストで審査してください。

## 生成者の制約（審査の前提）

- 生成者は数値・順位を提供データ（各県の順位・値・7地方区分・比較基準値（公表の全国値、無ければ47都道府県の単純平均））だけから書き、施設名・政策名・制度名・企業名の使用を禁止されている。太平洋側 / 日本海側・都市部 / 地方部・内陸といった一般的な地理の言及は許されている（ただし地理として誤っていれば MAJOR。例: 静岡県や長野県を日本海側と書く）
- regionalAnalysis は地方ごとに代表例 1 県までしか数値を挙げない規定なので、ある県が regionalAnalysis に登場しないことは矛盾でも誤りでもない

## 判定規則

- 機械監査で捕まえにくい意味品質だけを見る
- insights と regionalAnalysis が同じ内容を反復していない
- 順位や県名の読み上げではなく、分布の読み解きになっている
- 因果を断定せず、中立なですます調である
- 数値・順位・地方所属・「地方内で最も高い / 低い」の主張が、審査対象 JSON 内の他の記述と矛盾するものは MAJOR（誤りが公開される）
- 候補内照合表がある場合、平均・平均上下の県数・先頭5件合計・rank・value・同順位数・地方内番手の**候補内整合性**はその表で判定する。valueから順位を並べ直したり、同順位や集計値を独自に計算し直したりしない
- 候補内照合表は生成に渡した観測値から作ったもので、外部ソースに対する正確性を保証しない。事実矛盾を指摘するときは、候補本文に実際に書かれている文言と表の値を引用して照合し、候補に存在しない文言を推定して指摘しない
- 「指標の限定」がある指標で、FAQ や insights が限定を書かずに全体の値のように述べていたら MAJOR（例: 女性だけの就業者数を「就業者数が最も多いのは」と書く）
- 地方の県と平均の上下を述べた文（「平均を下回る県が多い」「目立つ」「すべて」「○○県だけ」）は、「地方ごとの上下」の表と 1 文ずつ照合し、件数の多い少ないか県名が合わなければ MAJOR。「上半分」「下半分」が地方の中の話か全国の話か読み取れず、全国の順位と合わない文も MAJOR
- 太平洋側・日本海側・内陸などの分け方で差を述べた文は、表の県の値で確かめ、当てはまらない県があれば MAJOR
- 倍率と差は「指標の限定・定義・計算済みの値」と一致しなければ MAJOR。表に無い件数や倍率を本文が独自に作っていたら、照合表で確かめて違えば MAJOR
- 主語と述語が食い違う文、対比になっていない「〜が、」「一方」、何と何の相関か分からない一文など、一度読んで意味が通らない文は MAJOR
- 文字化け・JSON としての破損は BLOCK
- FAQ が自然な検索質問で、回答が簡潔である
- 地方所属は一般的な別区分ではなく、下記の「このサイトの7地方区分」を正典として判定する
- BLOCK または MAJOR が1件でもあれば REVISE。MINORだけならPASSにしてよい
- 修正文は作らず、問題箇所と理由だけを返す

## このサイトの7地方区分

${regionMap}

## 指標の限定・定義・計算済みの値

${facts || "なし"}

## 観測値から決定的に作った内部整合性表

${consistencyTable || "照合表なし"}

rankingKey: ${rankingKey}

## 審査対象JSON

${JSON.stringify(candidate)}`;
}

export function parseGeminiCriticVerdict(
  text: string,
): Omit<GeminiCriticVerdict, "attempts" | "usage"> {
  const parsed = JSON.parse(text) as Partial<GeminiCriticVerdict>;
  if (parsed.verdict !== "PASS" && parsed.verdict !== "REVISE") {
    throw new Error("critic verdict が PASS / REVISE ではありません");
  }
  if (!Array.isArray(parsed.issues)) throw new Error("critic issues が配列ではありません");
  const issues = parsed.issues as GeminiCriticIssue[];
  // モデルが PASS と書いても BLOCK / MAJOR を同時に返したら決定的に REVISE。
  const hasBlockingIssue = issues.some(
    (issue) => issue.severity === "BLOCK" || issue.severity === "MAJOR",
  );
  return { verdict: hasBlockingIssue ? "REVISE" : parsed.verdict, issues };
}

export async function reviewAiContentWithGemini(options: {
  rankingKey: string;
  candidate: unknown;
  observed?: readonly CriticObservedRow[];
  display?: RankingValueDisplay | null;
  facts?: string;
  apiKey: string;
  model?: string;
  maxAttempts?: number;
}): Promise<GeminiCriticVerdict> {
  const generated = await generateContentText({
    prompt: buildGeminiCriticPrompt(options.rankingKey, options.candidate, options.observed, options.display, options.facts),
    apiKey: options.apiKey,
    model: options.model,
    responseJsonSchema: GEMINI_CRITIC_RESPONSE_SCHEMA,
    temperature: 0.1,
    maxOutputTokens: 2_048,
    maxAttempts: options.maxAttempts,
  });
  return {
    ...parseGeminiCriticVerdict(generated.text),
    attempts: generated.attempts,
    usage: generated.usage,
  };
}
