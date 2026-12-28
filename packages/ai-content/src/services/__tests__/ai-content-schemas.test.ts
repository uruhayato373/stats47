import { describe, expect, it } from "vitest";

import { buildAiContentResponseSchema, CRITIC_RESPONSE_SCHEMA } from "../ai-content-schemas";

describe("AI content response schema", () => {
  it("FAQ は 5 件に固定し、県別解説は出力させない", () => {
    const schema = buildAiContentResponseSchema() as any;
    expect(schema.properties.faq.properties.items).toMatchObject({ minItems: 5, maxItems: 5 });
    // 県別解説はサイトに表示していないので生成しない (2026-12-08 オーナー決定)
    expect(schema.properties).not.toHaveProperty("prefectureCommentary");
    expect(schema.required).toEqual(["faq", "regionalAnalysis", "insights"]);
  });

  it("審査の指摘先に県別解説を含めない", () => {
    const section = (CRITIC_RESPONSE_SCHEMA as any).properties.issues.items.properties.section;
    expect(section.enum).toEqual(["faq", "regionalAnalysis", "insights", "overall"]);
  });

  it("独立批評は PASS / REVISE のみ許容する", () => {
    const schema = CRITIC_RESPONSE_SCHEMA as any;
    expect(schema.properties.verdict.enum).toEqual(["PASS", "REVISE"]);
    expect(schema.required).toEqual(["verdict", "issues"]);
  });
});
