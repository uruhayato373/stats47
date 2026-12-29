/**
 * 都道府県×テーマのページの解説 (`data/areas/theme-commentary/<テーマ>/<県>.json`) を書かせる prompt と、独立審査の prompt (純関数)。
 *
 * 本文に書いてよい数は、その県のテーマの指標の値・年・順位 (`buildAreaThemeFacts`) と定義文の数だけで、公開前に
 * `auditAreaThemeCommentary` が確かめる (AREA-THEME-COMMENTARY-01)。審査の出力の読み方は市区町村の解説と共通。
 */
import type { AreaThemeChapterFacts, AreaThemeCommentary, AreaThemeFactMetric, AreaThemeFacts } from "@stats47/ranking";

import type { MunicipalityCommentaryRevision } from "./municipality-commentary-prompt";

export type AreaThemeCommentaryRevision = MunicipalityCommentaryRevision;

/** 監査の範囲 (150〜450 字・答え 30〜200 字) より内側を狙わせる */
export const AREA_THEME_PROMPT_LENGTHS = { summary: [200, 380], faqAnswer: [40, 160], chapter: [80, 170] } as const;

/** 事実に順位が 1 つも無い (全国の値だけ) か。テーマのトップ (全国) の解説がこれに当たる */
function hasNoRank(facts: AreaThemeFacts): boolean {
  return facts.metrics.every((m) => m.rank === null);
}

function factsBlock(facts: AreaThemeFacts): string {
  return JSON.stringify(
    {
      [hasNoRank(facts) ? "地域" : "県"]: facts.areaName,
      テーマ: facts.themeTitle,
      指標: facts.metrics.map((m) => ({
        名前: m.label,
        年: m.yearName,
        値: m.value,
        順位: m.rank === null ? "なし" : `${m.areaCount}都道府県中${m.rank}位 (${m.rankOrder ?? "向き不明"})`,
        最初の年の値: m.earliest ? `${m.earliest.yearName} ${m.earliest.value}` : "なし",
      })),
    },
    null,
    1,
  );
}

export function buildAreaThemeCommentaryPrompt(
  facts: AreaThemeFacts,
  revision?: AreaThemeCommentaryRevision,
): string {
  const [sMin, sMax] = AREA_THEME_PROMPT_LENGTHS.summary;
  const [aMin, aMax] = AREA_THEME_PROMPT_LENGTHS.faqAnswer;
  const noRank = hasNoRank(facts);
  const lines = [
    `「${facts.areaName}の${facts.themeTitle}」のページに載せる解説を書いてください。読者は${noRank ? "日本全体" : "この県"}のこの分野の状況を知りたい人です。`,
    "",
    "## 絶対ルール (1 つでも破ると公開されない)",
    "- 書いてよい数は、下の「事実」にある値・年・順位・都道府県の数だけ。",
    "- 自分で計算した数を書かない。倍率・差・増減率・合計・平均は、事実に無ければ書かない。増えた・減ったは、最初の年の値と最新の値を並べて言う。",
    "- 値は事実の書き方 (「59.3兆円」「28.16％」) のまま写す。",
    "- 順位の向きは事実の「大きい順・小さい順」に従う。小さい順の指標で 1 位を「多い」と書かない。",
    "- 「(大きい順)」のような向きの注記を本文に写さない。大きい順の 1 位は「最も高い・多い」、47 位は「最も低い・少ない」と言葉で書く。",
    "- 「人口千対」「指数」は「人口千人あたり5.36件」「15〜64歳100人に対して16.5人」のように意味の分かる言い方に直す (数は変えない)。",
    "- 「のはず」「と思われる」「だろう」「と考えられる」「壊滅」「致命的」を使わない。原因・背景・将来の予測を書かない。",
    "- 他の県の名前や値を書かない (事実に無い)。",
    ...(noRank
      ? [
          "- この事実には順位が無い (全国の値だけ)。「47都道府県中」「全国○位」「1位」「上位・下位」など順位や県の比較を書かない。全国の値・最新の年・最初の年の値だけで書く。",
        ]
      : []),
    "",
    "## 事実 (配信値から機械で作った値)",
    "```json",
    factsBlock(facts),
    "```",
    "",
    "## 書く欄",
    noRank
      ? `- summary (${sMin}〜${sMax}字): ${facts.areaName}のこの分野を、主な 3〜5 指標の最新の値と、最初の年からの変化で説明する。「${facts.areaName}の」で書き始める。`
      : `- summary (${sMin}〜${sMax}字): ${facts.areaName}のこの分野を、順位が上位または下位で目立つ指標から順に 3〜5 指標で説明する。県名で書き始める。`,
    noRank
      ? `- faq (3〜4 問): 「${facts.areaName}の〇〇はどれくらい？」「〇〇は増えている？」のように検索する人が聞く問いと、事実だけで答える答え (各 ${aMin}〜${aMax}字)。`
      : `- faq (3〜4 問): 「${facts.areaName}の〇〇は全国で何位？」のように検索する人が聞く問いと、事実だけで答える答え (各 ${aMin}〜${aMax}字)。`,
    "",
    "## 出力",
    "次の形の JSON だけを出力してください。前置きや説明は書かない。",
    "```json",
    '{"summary": "<文章>", "faq": [{"question": "<問い>", "answer": "<答え>"}]}',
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

export const AREA_THEME_COMMENTARY_SYSTEM_PROMPT =
  "あなたは日本の地域統計の編集者です。与えられた事実だけを使い、平易で正確な日本語の解説を JSON で書きます。";

export const AREA_THEME_CRITIC_SYSTEM_PROMPT =
  "あなたは統計サイトの独立レビュアーです。解説が事実と食い違っていないか、読者に誤解を与えないかだけを判定し、修正文は作りません。";

/** 1 章の prompt に渡す指標の上限。多い章は先頭の指標と、順位が上下の端に近い指標を選ぶ */
export const AREA_THEME_CHAPTER_METRIC_LIMIT = 10;
/** 定義文 1 本の長さの上限 (長い説明の後ろは読み方に使わない) */
const DEFINITION_MAX_CHARS = 220;

/** 章の事実を prompt に渡す指標だけにする。並びは画面の表示順のまま */
export function selectChapterMetrics(chapter: AreaThemeChapterFacts): AreaThemeChapterFacts {
  if (chapter.metrics.length <= AREA_THEME_CHAPTER_METRIC_LIMIT) return chapter;
  const extremity = (m: AreaThemeFactMetric) => (m.rank === null ? 0 : Math.abs(m.rank - (m.areaCount + 1) / 2));
  const [lead, ...others] = chapter.metrics;
  const picked = new Set([
    lead,
    ...[...others].sort((a, b) => extremity(b) - extremity(a)).slice(0, AREA_THEME_CHAPTER_METRIC_LIMIT - 1),
  ]);
  return { ...chapter, metrics: chapter.metrics.filter((m) => picked.has(m)) };
}

/** 順位を言葉にする。モデルが向きを取り違えないよう、値の大小のどちら側かまで書いて渡す */
function rankPosition(m: AreaThemeFactMetric): string {
  if (m.rank === null || m.rankOrder === null) return "順位なし";
  const fromTop = m.rankOrder === "大きい順" ? m.rank : m.areaCount + 1 - m.rank;
  const side = fromTop <= m.areaCount / 4 ? "値が大きい方" : fromTop > (m.areaCount * 3) / 4 ? "値が小さい方" : "中ほど";
  return `${m.areaCount}都道府県中${m.rank}位 (${m.rankOrder}。全国の中では${side})`;
}

function chaptersBlock(chapters: readonly AreaThemeChapterFacts[]): string {
  return JSON.stringify(
    chapters.map((chapter) => ({
      key: chapter.key,
      章の問い: chapter.title,
      ...(chapter.description ? { 章の読み方の注意: chapter.description } : {}),
      指標: chapter.metrics.map((m) => ({
        名前: m.label,
        定義: (chapter.definitions[m.rankingKey] ?? []).join(" / ").slice(0, DEFINITION_MAX_CHARS),
        年: m.yearName,
        値: m.value,
        順位: rankPosition(m),
        ...(m.trend && m.earliest
          ? {
              最初の年の値: `${m.earliest.yearName} ${m.earliest.value}`,
              最初の年からの変化: m.trend.change,
              最も大きかった年: `${m.trend.highest.yearName} ${m.trend.highest.value}`,
              最も小さかった年: `${m.trend.lowest.yearName} ${m.trend.lowest.value}`,
            }
          : { 推移: "この指標は 1 年分だけ" }),
      })),
    })),
    null,
    1,
  );
}

export type AreaThemeChapterText = { key: string; body: string };

/** 章ごとの解説を書かせる prompt。summary は審査済みで、重複を避けるための参考として渡す */
export function buildAreaThemeChapterPrompt(
  facts: AreaThemeFacts,
  chapters: readonly AreaThemeChapterFacts[],
  summary: string,
  revision?: { previous: readonly AreaThemeChapterText[]; problems: Readonly<Record<string, readonly string[]>> },
): string {
  const [min, max] = AREA_THEME_PROMPT_LENGTHS.chapter;
  const lines = [
    `「${facts.areaName}の${facts.themeTitle}」のページは章に分かれ、章ごとに指標のカードと推移のグラフが並んでいます。各章の見出しのすぐ下に置く、短い解説を書いてください。`,
    "値と順位はすぐ下のカードに出ているので、読み上げる必要はありません。読者が知りたいのは「この章の数字を合わせて見ると、この県について何が言えるか」です。",
    "",
    "## 書き方",
    `- 1 章につき 1〜2 文、${min}〜${max}字。最初の文で、章の指標どうしを比べて分かることを言い切る。`,
    "- 比べ方の例: 総量は大きいのに1人あたりでは中ほど、2 つの指標の全国での位置が逆、片方は増えてもう片方は減った、最も大きかった年から下がってきた。",
    "- 指標が 1 つの章は、推移の形 (最も大きかった年・最も小さかった年と今の位置関係) と、全国の中での位置を組み合わせて言う。",
    "- 2 文目は、その読み取りを支える値か、定義から分かる読み方の注意 (例: 件数で、人口あたりではない) を 1 つだけ書く。",
    "- 数は、言いたいことを支えるものだけを多くて 3 つ。「〇位」は 1 章に 2 回までで、3 つ以上の指標の位置を言うときは「大きい方」「中ほど」「小さい方」と言葉で書く。「AはX、BはY、CはZ」と並べない。",
    "- 章の問いに答える。県名は 1 回まで。文は「です・ます」で終える。",
    "",
    "## 絶対ルール (1 つでも破ると公開されない)",
    "- 使ってよい事実と数は、その章の「事実」にあるものだけ。ほかの章の数を書かない。",
    "- 自分で計算した数を書かない。倍率・差・増減率・合計・平均・「約〇割」「半分」「〇倍」も書かない。",
    "- 値は事実の書き方のまま写す。順位は事実の「全国の中では」の側に従い、多い・少ない、高い・低いを取り違えない。",
    "- 変化は「最初の年からの変化」に従う。途中の年に続けて増えた・減ったとは書かない (途中の値は渡していない)。",
    "- 原因・背景・影響・評価 (良い・悪い・豊か・深刻)・将来の予測を書かない。「〜ため」「〜により」で理由を述べない。「人口だけでは説明できない」のような、数の関係を超えた解釈も書かない。",
    "- 年や単位、対象が違う指標の値の大小を直接比べない。全国の中での位置どうしは比べてよい。",
    "- 県の総量 (件数・トン・人数・合計額) の大小を、住民の行動や県の特徴 (「少なく出す県」「よく使う県」) に言い換えない。総量は総量として書く。",
    "- 県庁所在市の値は「県庁所在市では」と書き、県全体の値のように書かない。二人以上の世帯などの対象も広げない。",
    "- 他の県の名前や値を書かない。「のはず」「と思われる」「だろう」「と考えられる」を使わない。",
    "- 下の「ページの要約」や、ほかの章と同じ文・同じ内容を書かない。",
    "- 言えることが値と順位の読み上げしか無い章は、無理に書かず出力から外す。",
    "",
    "## 事実 (章ごと。配信値から機械で作った値)",
    "```json",
    chaptersBlock(chapters),
    "```",
    "",
    "## ページの要約 (繰り返さないための参考)",
    summary,
    "",
    "## 出力",
    "次の形の JSON だけを出力してください。前置きや説明は書かない。",
    "```json",
    '{"chapters": [{"key": "<章の key>", "body": "<解説>"}]}',
    "```",
  ];
  if (revision) {
    lines.push("", "## 前回の出力の直すべき点 (上の事実にある章だけを書き直す)");
    for (const chapter of chapters) {
      const previous = revision.previous.find((entry) => entry.key === chapter.key);
      lines.push(`- ${chapter.key}: ${(revision.problems[chapter.key] ?? ["出力に無かった"]).join(" / ")}`);
      if (previous) lines.push(`  前回の文: ${previous.body}`);
    }
  }
  return lines.join("\n");
}

/** 章の解説の出力を読む。読めなければ例外 */
export function parseAreaThemeChapterOutput(text: string): AreaThemeChapterText[] {
  const body = text.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
  const raw = JSON.parse(body.slice(body.indexOf("{"), body.lastIndexOf("}") + 1)) as { chapters?: unknown };
  if (!Array.isArray(raw.chapters)) throw new Error("chapters が配列でない");
  return raw.chapters.map((entry) => {
    const e = entry as Record<string, unknown>;
    if (typeof e?.key !== "string" || typeof e?.body !== "string") throw new Error("chapters の形が違う");
    return { key: e.key.trim(), body: e.body.trim() };
  });
}

/** 章の審査の結果。MAJOR が付いた章の key → 指摘。章の key が読めない MAJOR は、どの章も通さない */
export function parseAreaThemeChapterVerdict(text: string, keys: readonly string[]): Record<string, string[]> {
  const body = text.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
  const raw = JSON.parse(body.slice(body.indexOf("{"), body.lastIndexOf("}") + 1)) as { verdict?: unknown; issues?: unknown };
  if (raw.verdict !== "PASS" && raw.verdict !== "REVISE") throw new Error(`verdict が読めない: ${String(raw.verdict)}`);
  const majors = (Array.isArray(raw.issues) ? raw.issues : []).filter(
    (issue): issue is { severity: string; message: string; chapter?: unknown } =>
      issue?.severity === "MAJOR" && typeof issue.message === "string",
  );
  const problems: Record<string, string[]> = {};
  for (const issue of majors) {
    const targets = keys.filter((key) => key === issue.chapter);
    for (const key of targets.length > 0 ? targets : keys) (problems[key] ??= []).push(issue.message);
  }
  if (raw.verdict === "REVISE" && majors.length === 0) for (const key of keys) problems[key] = ["審査が REVISE (指摘なし)"];
  return problems;
}

export function buildAreaThemeCriticPrompt(
  facts: AreaThemeFacts,
  content: Pick<AreaThemeCommentary, "summary" | "faq"> & { chapters?: readonly AreaThemeChapterText[] },
  /** 章の解説を審査するときの、章ごとの事実 */
  chapterFacts: readonly AreaThemeChapterFacts[] = [],
): string {
  const hasChapters = (content.chapters?.length ?? 0) > 0;
  return [
    `「${facts.areaName}の${facts.themeTitle}」の解説を審査してください。修正文は作らず、判定と指摘だけを返します。`,
    "",
    "## MAJOR とする誤り",
    "- 指標名・値・年・順位が事実と食い違う、または順位の向き (大きい順・小さい順) を取り違えて多い・少ないを言っている",
    "- 事実に無い原因・背景・他県の値・将来の予測を、確かな事実として書いている",
    "- FAQ の問いと答えが噛み合わない、または答えが本文と矛盾する",
    ...(hasChapters
      ? [
          "- 章の解説 (chapters) が、その章の事実から言えないことを言っている (関係の取り違え、対象や年の違う値の大小の比較、県庁所在市の値を県全体の値とする書き方、途中の年の動きの断定、「人口だけでは説明できない」のような数の関係を超えた解釈、県の総量の大小を住民の行動に言い換える書き方)",
          "- 章の解説が、値と順位を並べただけで、指標どうしの関係・推移の形・読み方のどれも述べていない",
          "- 章の解説が、章の問いと関係の無い内容か、要約・ほかの章の言い換えになっている",
          "- ただし章の解説は 1〜2 文と決まっている。触れていない指標や年がある、推移や値をもっと書けるという指摘は MAJOR にせず、書いてあることの正しさと、関係・推移の形・読み方のどれか 1 つを伝えているかで判定する",
        ]
      : []),
    "## MINOR とする点",
    "- 同じ内容の繰り返し、読みにくい文",
    "",
    "## 事実",
    "```json",
    factsBlock(facts),
    "```",
    "",
    ...(hasChapters ? ["## 章ごとの事実", "```json", chaptersBlock(chapterFacts), "```", ""] : []),
    "## 解説",
    "```json",
    JSON.stringify(content, null, 1),
    "```",
    "",
    ...(hasChapters
      ? ["審査の対象は chapters です。summary と faq は審査済みで、矛盾と重複を見るための参考です。指摘には章の key を付けてください。", ""]
      : []),
    "## 出力",
    `次の形の JSON だけを出力してください: {"verdict": "PASS" | "REVISE", "issues": [{"severity": "MAJOR" | "MINOR", ${hasChapters ? '"chapter": "<章の key>", ' : ""}"message": "<指摘>"}]}`,
    "MAJOR が 1 件でもあれば REVISE にしてください。",
  ].join("\n");
}

/** 生成の出力から summary と faq を取り出す。読めなければ例外 */
export function parseAreaThemeCommentaryOutput(text: string): Pick<AreaThemeCommentary, "summary" | "faq"> {
  const body = text.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
  const raw = JSON.parse(body.slice(body.indexOf("{"), body.lastIndexOf("}") + 1)) as Record<string, unknown>;
  if (typeof raw.summary !== "string") throw new Error("summary が文字列でない");
  const faq = Array.isArray(raw.faq) ? raw.faq : [];
  return {
    summary: raw.summary.trim(),
    faq: faq.map((entry) => {
      const e = entry as Record<string, unknown>;
      if (typeof e.question !== "string" || typeof e.answer !== "string") throw new Error("faq の形が違う");
      return { question: e.question.trim(), answer: e.answer.trim() };
    }),
  };
}
