/**
 * 意味レビュー (critic) が REVISE を返したとき、指摘のあった節だけを書き直させる (2026-12-08)。
 *
 * なぜ要るか: 以前は指摘が 1 節でも JSON 全体を再生成していた。出力の約 8 割は 47 県の県別解説
 * (prefectureCommentary) で、出力は費用の約 6 割を占める (history.csv の 12-08 の 8 run・147 指標で
 * 作成の呼び出しは 1 指標あたり 1.44 回)。指摘が要約・FAQ だけなら県別解説を書き直す必要は無い。
 *
 * 約束:
 *   - MINOR は書き直しの対象にしない (従来の criticRevisionPrompt と同じ)
 *   - 指摘が "overall" を含む、または 4 節すべてにかかるときは全体を作り直す (どこを直すか決められない)
 *   - 書き直した節は残した節と合わせてから、監査と意味レビューを最初から通す (ゲートは緩めない)
 */
import type { GeminiJsonSchema } from "./gemini-content-schemas";

export const REVISABLE_SECTIONS = ["faq", "regionalAnalysis", "insights", "prefectureCommentary"] as const;
export type RevisableSection = (typeof REVISABLE_SECTIONS)[number];

export type CriticIssue = { section: string; severity: string; message: string };

const isRevisable = (section: string): section is RevisableSection =>
  (REVISABLE_SECTIONS as readonly string[]).includes(section);

const blocking = (issues: CriticIssue[]) => issues.filter((issue) => issue.severity !== "MINOR");

/** 書き直す節。null は全体を作り直す */
export function planCriticRevision(issues: CriticIssue[]): RevisableSection[] | null {
  const relevant = blocking(issues);
  if (relevant.length === 0) return null;
  if (relevant.some((issue) => !isRevisable(issue.section))) return null;
  const sections = REVISABLE_SECTIONS.filter((section) => relevant.some((issue) => issue.section === section));
  return sections.length === REVISABLE_SECTIONS.length ? null : sections;
}

function feedbackLines(issues: CriticIssue[]): string {
  return blocking(issues)
    .slice(0, 8)
    .map((issue) => `- [${issue.section}/${issue.severity}] ${issue.message}`)
    .join("\n");
}

/** 全体を作り直すときの指示 (従来どおり) */
export function buildFullRevisionPrompt(originalPrompt: string, issues: CriticIssue[]): string {
  return `${originalPrompt}\n\n## 前回候補の独立レビュー指摘\n\n次の問題をすべて解消し、JSON 全体を再生成してください。\n${feedbackLines(issues)}`;
}

/**
 * 指摘のあった節だけを書き直させる指示。残す節のうち短いもの (県別解説以外) は、重複を避けるために参考として渡す。
 * 県別解説は 47 件で長く、ほかの節はそれを参照しないので渡さない。
 */
export function buildSectionRevisionPrompt(
  originalPrompt: string,
  issues: CriticIssue[],
  sections: RevisableSection[],
  previous: Record<string, unknown>,
): string {
  const kept = REVISABLE_SECTIONS.filter((section) => !sections.includes(section) && section !== "prefectureCommentary");
  const reference = kept.length
    ? `\n\n## そのまま使う節 (参考。書き直さない・返さない)\n\n${JSON.stringify(
        Object.fromEntries(kept.map((section) => [section, previous[section]])),
        null,
        1,
      )}`
    : "";
  return (
    `${originalPrompt}\n\n## 前回候補の独立レビュー指摘\n\n次の問題をすべて解消してください。\n${feedbackLines(issues)}` +
    `${reference}\n\n## 今回の出力\n\n上の出力形式のうち ${sections.join("・")} だけを書き直し、` +
    `そのキーだけを持つ JSON を返してください (ほかの節は前回のものを使うので含めない)。節の中の形と規則は上の出力形式に従ってください。`
  );
}

/** 書き直した節を前回の候補に重ねる。書き直すはずの節が欠けていれば null */
export function mergeRevisedSections<T extends Record<string, unknown>>(
  previous: T,
  revised: Record<string, unknown>,
  sections: RevisableSection[],
): T | null {
  if (sections.some((section) => revised[section] === undefined || revised[section] === null)) return null;
  return { ...previous, ...Object.fromEntries(sections.map((section) => [section, revised[section]])) };
}

/** 書き直す節だけを持つ応答の形 (Gemini の structured output 用) */
export function pickResponseSchema(schema: GeminiJsonSchema, sections: RevisableSection[]): GeminiJsonSchema {
  const properties = (schema as { properties: Record<string, unknown> }).properties;
  return {
    ...schema,
    properties: Object.fromEntries(sections.map((section) => [section, properties[section]])),
    required: [...sections],
  } as GeminiJsonSchema;
}
