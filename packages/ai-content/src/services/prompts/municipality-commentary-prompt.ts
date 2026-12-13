/**
 * 市区町村ランキングの解説 (`data/municipalities/ai-content/<key>.json`) を書かせる prompt と、独立審査の prompt (純関数)。
 *
 * 都道府県ランキングの解説とは別契約 (`.claude/rules/ranking-content-standards.md`「市区町村の解説」)。
 * 本文に書いてよい数は、配信値から決定的に作る事実 (`buildMunicipalityAiFacts`)・定義文・本文に名前を出した自治体の
 * 値と順位だけで、公開前に `auditMunicipalityAiContent` がそれを確かめる。この prompt は監査に落ちる書き方
 * (計算した倍率・差、推測の表現、率の指標を件数で聞く FAQ) を冒頭で止める (2026-12-09 MUNI-AI-CONTENT-EXPAND-01)。
 */
import type { MunicipalityAiContent, MunicipalityAiFacts } from "@stats47/ranking";

export interface MunicipalityCommentaryMetricText {
  title: string;
  description: string;
  unit: string;
}

export interface MunicipalityCommentaryRevision {
  /** 前回の出力 (JSON 文字列) */
  previous: string;
  /** 決定的な監査の blocker、または審査の指摘 */
  problems: readonly string[];
}

/** 本文の各欄の字数 (監査の範囲より内側を狙わせる) */
export const MUNICIPALITY_COMMENTARY_LENGTHS = {
  summary: [180, 420],
  prefectureDistribution: [100, 320],
  population: [80, 240],
} as const;

const RATE_UNIT = /[％%‰]/;
/** 対象から外す行の理由 (entity policy の決まり。書き手にも審査にも同じ事実として渡す) */
const EXCLUDED_ROWS_REASON = "政令指定都市の行政区と、東京都の特別区をまとめた合計行は、ほかの行と重なるため外す";

function factsBlock(facts: MunicipalityAiFacts): string {
  return JSON.stringify(
    {
      指標: facts.title,
      単位: facts.unit,
      年: facts.yearName,
      値のある自治体の数: facts.valueCount,
      比べる対象の自治体の数: facts.entityCount,
      対象から外した行の数: facts.excludedEntityCount,
      外した行の理由: EXCLUDED_ROWS_REASON,
      中央値: facts.median,
      値が正の自治体の数: facts.positiveCount,
      値が負の自治体の数: facts.negativeCount,
      値が0の自治体の数: facts.zeroCount,
      上位10: facts.top,
      下位10: facts.bottom,
      [`上位${facts.topSpan}自治体の県ごとの数`]: facts.topBoundaryTie
        ? TIE_NOTE
        : facts.prefectureInTop.slice(0, 8),
      [`下位${facts.topSpan}自治体の県ごとの数`]: facts.bottomBoundaryTie
        ? TIE_NOTE
        : facts.prefectureInBottom.slice(0, 8),
      ...(facts.topBoundaryTie ? { [`上位${facts.topSpan}の境目で同じ順位の自治体`]: facts.topBoundaryTie } : {}),
      ...(facts.bottomBoundaryTie ? { [`下位${facts.topSpan}の境目で同じ順位の自治体`]: facts.bottomBoundaryTie } : {}),
    },
    null,
    1,
  );
}

/** 同じ順位の自治体が境目をまたぐ側は、県ごとの数を数えない (並び順で切っただけの数になるため。MUNI-AI-FACTS-TIES-01) */
const TIE_NOTE = "同じ順位の自治体が境目をまたぐため数えない";

export function buildMunicipalityCommentaryPrompt(
  facts: MunicipalityAiFacts,
  metric: MunicipalityCommentaryMetricText,
  revision?: MunicipalityCommentaryRevision,
): string {
  const [sMin, sMax] = MUNICIPALITY_COMMENTARY_LENGTHS.summary;
  const [dMin, dMax] = MUNICIPALITY_COMMENTARY_LENGTHS.prefectureDistribution;
  const [pMin, pMax] = MUNICIPALITY_COMMENTARY_LENGTHS.population;
  const isRate = RATE_UNIT.test(facts.unit);
  const lines = [
    `全国の市区町村ランキング「${facts.title}」のページに載せる解説を書いてください。`,
    "",
    "## 絶対ルール (1 つでも破ると公開されない)",
    "- 書いてよい数は、下の「事実」にある数、指標の定義文にある数、本文に名前を出した自治体の値と順位だけ。",
    "- 自分で計算した数を書かない。倍率 (「約3倍」)・差 (「5,000人多い」)・合計・割合・平均は、事実に無ければ書かない。",
    "- 数は事実と同じ値を、千の位のカンマ付きで書く。小数は事実の桁数以内で丸める。単位は事実の単位を使う。",
    "- 自治体は「県名+市区町村名」で書く (例: 北海道別海町)。1位の自治体には必ず触れる。",
    "- 「のはず」「と思われる」「だろう」「と考えられる」「壊滅」「致命的」を使わない。言い切れることだけを書く。",
    "- 配信値に無い出来事・年号・統計・制度の数字を書かない。地理や産業の説明は、離島・政令指定都市・県庁所在地のような一般的な位置づけにとどめる。",
    "- 順位の向きは事実の上位10の値で確かめる (1位の値が大きければ大きい順)。",
    ...(isRate
      ? ["- この指標は率・割合なので、FAQ で一番を聞くときは「〜率が最も高い」「〜の割合が最も低い」のように率・割合の語を入れる。"]
      : []),
    "",
    "## 指標の定義",
    `- 名前: ${facts.title}`,
    `- 単位: ${metric.unit}`,
    `- 説明: ${metric.description || "(なし)"}`,
    "",
    "## 事実 (配信値から機械で作った値)",
    "```json",
    factsBlock(facts),
    "```",
    "",
    "## 書く欄",
    `- summary (${sMin}〜${sMax}字): 最も大きい・小さい自治体とその値、続く 2〜4 自治体、中央値。`,
    `- prefectureDistribution (${dMin}〜${dMax}字): 上位${facts.topSpan}・下位${facts.topSpan}に入った自治体を県ごとに数えた結果の読み方。`,
    ...(facts.topBoundaryTie || facts.bottomBoundaryTie
      ? [
          `  - 「${TIE_NOTE}」とある側は県ごとの数を書かない。代わりに、境目の順位を同じ値で分け合う自治体の数 (事実の「境目で同じ順位の自治体」) を書き、そのため県ごとには数えられないことを説明する。`,
        ]
      : []),
    `- population (${pMin}〜${pMax}字): 比べる対象 (市・町・村と東京都の特別区) の数、値のある数、外した行の数とその理由 (政令指定都市の行政区と特別区の合計行は重なるため外す)、定義の要点。`,
    "- faq (3〜5 問): 検索する人が聞きそうな問い (最も多い・少ない自治体、指標の意味など) と、事実だけで答える答え。",
    "",
    "## 出力",
    "次の形の JSON だけを出力してください。前置きや説明は書かない。",
    "```json",
    '{"summary": "<文章>", "prefectureDistribution": "<文章>", "population": "<文章>", "faq": [{"question": "<問い>", "answer": "<答え>"}]}',
    "```",
  ];
  if (revision) {
    lines.push(
      "",
      "## 前回の出力の直すべき点",
      ...revision.problems.map((problem) => `- ${problem}`),
      "",
      "前回の出力 (直すべき点以外はできるだけ残す):",
      "```json",
      revision.previous,
      "```",
    );
  }
  return lines.join("\n");
}

export const MUNICIPALITY_COMMENTARY_SYSTEM_PROMPT =
  "あなたは日本の地域統計の編集者です。与えられた事実だけを使い、平易で正確な日本語の解説を JSON で書きます。";

export const MUNICIPALITY_CRITIC_SYSTEM_PROMPT =
  "あなたは統計サイトの独立レビュアーです。解説が事実と食い違っていないか、読者に誤解を与えないかだけを判定し、修正文は作りません。";

export function buildMunicipalityCriticPrompt(
  facts: MunicipalityAiFacts,
  content: Pick<MunicipalityAiContent, "summary" | "prefectureDistribution" | "population" | "faq">,
  metric?: MunicipalityCommentaryMetricText,
): string {
  return [
    `市区町村ランキング「${facts.title}」の解説を審査してください。修正文は作らず、判定と指摘だけを返します。`,
    "",
    "## MAJOR とする誤り",
    "- 自治体名・値・順位が事実と食い違う、または順位の向き (大きい順・小さい順) を取り違えている",
    "- 事実に無い出来事・統計・制度を、確かな事実として書いている",
    "- FAQ の問いと答えが噛み合わない、または答えが本文と矛盾する",
    "- 率・割合の指標を件数のように読ませている",
    "## MINOR とする点",
    "- 同じ内容の繰り返し、読みにくい文、不要に長い文",
    "",
    "## 指標の定義 (この文にある定義・説明は根拠として扱う)",
    `- 単位: ${metric?.unit ?? facts.unit}`,
    `- 説明: ${metric?.description || "(なし)"}`,
    "",
    "## 事実",
    "```json",
    factsBlock(facts),
    "```",
    "",
    "## 解説",
    "```json",
    JSON.stringify(content, null, 1),
    "```",
    "",
    "## 出力",
    '次の形の JSON だけを出力してください: {"verdict": "PASS" | "REVISE", "issues": [{"severity": "MAJOR" | "MINOR", "message": "<指摘>"}]}',
    "MAJOR が 1 件でもあれば REVISE にしてください。",
  ].join("\n");
}

export interface MunicipalityCriticVerdict {
  verdict: "PASS" | "REVISE";
  issues: Array<{ severity: "MAJOR" | "MINOR"; message: string }>;
}

/** 審査の出力を読む。MAJOR があるのに PASS なら決定的に REVISE へ倒す。読めなければ例外。 */
export function parseMunicipalityCriticVerdict(text: string): MunicipalityCriticVerdict {
  const body = text.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  const raw = JSON.parse(body.slice(start, end + 1)) as Partial<MunicipalityCriticVerdict>;
  const issues = (Array.isArray(raw.issues) ? raw.issues : [])
    .filter((issue) => issue && typeof issue.message === "string")
    .map((issue) => ({ severity: issue.severity === "MAJOR" ? ("MAJOR" as const) : ("MINOR" as const), message: issue.message }));
  if (raw.verdict !== "PASS" && raw.verdict !== "REVISE") throw new Error(`verdict が読めない: ${String(raw.verdict)}`);
  const verdict = issues.some((issue) => issue.severity === "MAJOR") ? "REVISE" : raw.verdict;
  return { verdict, issues };
}

/** 生成の出力から本文の 4 欄を取り出す。読めなければ例外。 */
export function parseMunicipalityCommentaryOutput(
  text: string,
): Pick<MunicipalityAiContent, "summary" | "prefectureDistribution" | "population" | "faq"> {
  const body = text.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
  const raw = JSON.parse(body.slice(body.indexOf("{"), body.lastIndexOf("}") + 1)) as Record<string, unknown>;
  const str = (key: string): string => {
    const value = raw[key];
    if (typeof value !== "string") throw new Error(`${key} が文字列でない`);
    return value.trim();
  };
  const faq = Array.isArray(raw.faq) ? raw.faq : [];
  return {
    summary: str("summary"),
    prefectureDistribution: str("prefectureDistribution"),
    population: str("population"),
    faq: faq.map((entry) => {
      const e = entry as Record<string, unknown>;
      if (typeof e.question !== "string" || typeof e.answer !== "string") throw new Error("faq の形が違う");
      return { question: e.question.trim(), answer: e.answer.trim() };
    }),
  };
}
