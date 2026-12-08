import { describe, expect, it } from "vitest";

import { buildAiContentResponseSchema } from "../gemini-content-schemas";
import {
  buildSectionRevisionPrompt,
  mergeRevisedSections,
  pickResponseSchema,
  planCriticRevision,
} from "../critic-revision";

/**
 * 守る意図 (2026-12-08): 指摘が一部の節だけなら、出力の約 8 割を占める 47 県の県別解説を書き直さない。
 * ただし、どこを直すか決められない指摘では従来どおり全体を作り直し、書き直しが欠けた候補は公開へ進めない。
 */
const issue = (section: string, severity = "MAJOR") => ({ section, severity, message: `${section} の指摘` });

describe("planCriticRevision", () => {
  it("指摘のあった節だけを、出力形式の順で返す", () => {
    expect(planCriticRevision([issue("insights"), issue("faq"), issue("insights", "BLOCK")])).toEqual(["faq", "insights"]);
  });

  it("MINOR だけの指摘は書き直しの対象にしない", () => {
    expect(planCriticRevision([issue("faq", "MINOR"), issue("regionalAnalysis")])).toEqual(["regionalAnalysis"]);
  });

  it("overall を含む・4 節すべて・MINOR だけのときは全体を作り直す (null)", () => {
    expect(planCriticRevision([issue("overall"), issue("faq")])).toBeNull();
    expect(
      planCriticRevision([issue("faq"), issue("regionalAnalysis"), issue("insights"), issue("prefectureCommentary")]),
    ).toBeNull();
    expect(planCriticRevision([issue("faq", "MINOR")])).toBeNull();
  });
});

describe("mergeRevisedSections", () => {
  const previous = { faq: "旧FAQ", regionalAnalysis: "旧地域", insights: "旧考察", prefectureCommentary: { items: [1] } };

  it("書き直した節だけを差し替え、県別解説は前回のものを残す", () => {
    const merged = mergeRevisedSections(previous, { insights: "新考察", prefectureCommentary: "勝手に返した" }, ["insights"]);
    expect(merged).toEqual({ ...previous, insights: "新考察" });
  });

  it("書き直すはずの節が応答に無ければ null (欠けた候補を公開へ進めない)", () => {
    expect(mergeRevisedSections(previous, { faq: "新FAQ" }, ["faq", "insights"])).toBeNull();
  });
});

describe("buildSectionRevisionPrompt", () => {
  it("書き直す節を名指しし、残す短い節は参考に渡すが、長い県別解説は渡さない", () => {
    const previous = { faq: { items: [] }, regionalAnalysis: "残す地域分析", insights: "旧考察", prefectureCommentary: { items: ["長い解説"] } };
    const text = buildSectionRevisionPrompt("元の指示", [issue("insights")], ["insights"], previous);
    expect(text).toContain("insights だけを書き直し");
    expect(text).toContain("残す地域分析");
    expect(text).not.toContain("長い解説");
    expect(text).not.toContain("旧考察");
  });
});

describe("pickResponseSchema", () => {
  it("書き直す節だけを必須にした応答の形を作る", () => {
    const schema = pickResponseSchema(buildAiContentResponseSchema(), ["faq", "insights"]) as {
      properties: Record<string, unknown>;
      required: string[];
    };
    expect(Object.keys(schema.properties)).toEqual(["faq", "insights"]);
    expect(schema.required).toEqual(["faq", "insights"]);
  });
});
