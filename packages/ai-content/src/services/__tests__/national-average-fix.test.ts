import { describe, expect, it } from "vitest";

import { auditRow } from "@stats47/ops/ai-content/audit-ai-content.mjs";

import { fixNationalAverageWording } from "../national-average-fix";

const LABEL = "47都道府県の単純平均";

describe("fixNationalAverageWording", () => {
  it("公表の全国値が無い指標で、文が崩れない「全国平均」を呼び名へ置き換え、監査の national-average-wording が消える", () => {
    const parsed = {
      insights: "東京都は全国平均を大きく上回ります。",
      regionalAnalysis: "九州地方は全国平均より低い水準です。",
      faq: [{ question: "全国平均はいくつ？", answer: "全国平均は120件です。" }],
      prefectureCommentary: { items: [{ commentary: "石川県は31位で全国平均をやや下回ります。" }] },
    };
    const before = auditRow({ rankingKey: "x", ...stringify(parsed) }, { hasPublishedNational: false });
    expect(before.blockers.map((b) => b.code)).toContain("national-average-wording");

    const { parsed: fixed, replaced, remaining } = fixNationalAverageWording(parsed, LABEL);

    expect(replaced).toBe(5);
    expect(remaining).toBe(0);
    expect(JSON.stringify(fixed)).not.toContain("全国平均");
    expect(fixed.insights).toBe(`東京都は${LABEL}を大きく上回ります。`);
    const after = auditRow({ rankingKey: "x", ...stringify(fixed) }, { hasPublishedNational: false });
    expect(after.blockers.map((b) => b.code)).not.toContain("national-average-wording");
  });

  it("言い換えると文が崩れる「全国平均」は残し、監査に落とさせる", () => {
    const parsed = { insights: "全国平均寿命との差が大きい県です。" };
    const { parsed: fixed, replaced, remaining } = fixNationalAverageWording(parsed, LABEL);
    expect(replaced).toBe(0);
    expect(remaining).toBe(1);
    expect(fixed.insights).toBe(parsed.insights);
  });

  it("呼び名が公表の全国値 (単純平均でない) の指標は何も変えない", () => {
    const parsed = { insights: "東京都は全国平均を上回ります。" };
    const result = fixNationalAverageWording(parsed, "全国値");
    expect(result.replaced).toBe(0);
    expect(result.parsed).toBe(parsed);
  });
});

/** generate-parallel.ts と同じく faq・prefectureCommentary は JSON 文字列で row に入る */
function stringify(p: Record<string, unknown>) {
  return {
    insights: p.insights ?? null,
    regionalAnalysis: p.regionalAnalysis ?? null,
    faq: p.faq ? JSON.stringify(p.faq) : null,
    prefectureCommentary: p.prefectureCommentary ? JSON.stringify(p.prefectureCommentary) : null,
  };
}
