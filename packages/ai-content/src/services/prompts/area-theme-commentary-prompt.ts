/**
 * 都道府県×テーマのページの解説 (`data/areas/theme-commentary/<テーマ>/<県>.json`) を書かせる prompt と、独立審査の prompt (純関数)。
 *
 * 本文に書いてよい数は、その県のテーマの指標の値・年・順位 (`buildAreaThemeFacts`) と定義文の数だけで、公開前に
 * `auditAreaThemeCommentary` が確かめる (AREA-THEME-COMMENTARY-01)。審査の出力の読み方は市区町村の解説と共通。
 */
import type { AreaThemeCommentary, AreaThemeFacts } from "@stats47/ranking";

import type { MunicipalityCommentaryRevision } from "./municipality-commentary-prompt";

export type AreaThemeCommentaryRevision = MunicipalityCommentaryRevision;

/** 監査の範囲 (150〜450 字・答え 30〜200 字) より内側を狙わせる */
export const AREA_THEME_PROMPT_LENGTHS = { summary: [200, 380], faqAnswer: [40, 160] } as const;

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

export function buildAreaThemeCriticPrompt(
  facts: AreaThemeFacts,
  content: Pick<AreaThemeCommentary, "summary" | "faq">,
): string {
  return [
    `「${facts.areaName}の${facts.themeTitle}」の解説を審査してください。修正文は作らず、判定と指摘だけを返します。`,
    "",
    "## MAJOR とする誤り",
    "- 指標名・値・年・順位が事実と食い違う、または順位の向き (大きい順・小さい順) を取り違えて多い・少ないを言っている",
    "- 事実に無い原因・背景・他県の値・将来の予測を、確かな事実として書いている",
    "- FAQ の問いと答えが噛み合わない、または答えが本文と矛盾する",
    "## MINOR とする点",
    "- 同じ内容の繰り返し、読みにくい文",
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
