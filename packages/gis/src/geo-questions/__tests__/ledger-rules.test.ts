import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { validateQuestionLedger, type QuestionLedger } from "../ledger-rules";

const ROOT = resolve(__dirname, "../../../../..");
const ledger = JSON.parse(readFileSync(resolve(ROOT, "data/geo/questions/questions.json"), "utf8")) as QuestionLedger;
const clone = (): QuestionLedger => structuredClone(ledger);

describe("問いの台帳", () => {
  it("意味の検査を通る", () => {
    expect(validateQuestionLedger(ledger)).toEqual([]);
  });

  it("試作の問いは不足している入力と解除条件を持つ", () => {
    const missing = ledger.questions.filter(
      (q) => q.publication.status === "prototype" && !(q as { blockers?: unknown[] }).blockers?.length,
    );
    expect(missing.map((q) => q.slug)).toEqual([]);
  });

  it("試作 4 本すべてが台帳にあり、分析の型は 2 つ、公開する 1 本は ic-population", () => {
    expect(ledger.questions.map((q) => q.slug).sort()).toEqual(["airport-tourism", "ic-manufacturing", "ic-population", "shinkansen-population"]);
    expect(ledger.analysisTypes).toHaveLength(2);
    expect(ledger.questions.filter((q) => q.publication.status === "first").map((q) => q.slug)).toEqual(["ic-population"]);
  });

  describe("壊した入力で落ちる", () => {
    it("存在しない分析の型を指す", () => {
      const broken = clone();
      broken.questions[0].analysisType = "no-such-type";
      expect(validateQuestionLedger(broken).join("\n")).toContain("analysisTypes に無い");
    });
    it("型が 3 つに増える", () => {
      const broken = clone();
      broken.analysisTypes.push({ ...broken.analysisTypes[0], id: "third" });
      expect(validateQuestionLedger(broken).join("\n")).toContain("2 つに絞る");
    });
    it("型の検算が空", () => {
      const broken = clone();
      broken.analysisTypes[0].invariants = [];
      expect(validateQuestionLedger(broken).join("\n")).toContain("検算");
    });
    it("公開する問いが 2 本になる", () => {
      const broken = clone();
      broken.questions[1].publication.status = "first";
      expect(validateQuestionLedger(broken).join("\n")).toContain("status=first");
    });
    it("本文が因果を断定する", () => {
      const broken = clone();
      broken.questions[0].lead = "IC のおかげで人口が増えた。";
      expect(validateQuestionLedger(broken).join("\n")).toContain("因果");
    });
    it("組の入力が無い", () => {
      const broken = clone();
      broken.questions[0].inputs = broken.questions[0].inputs.filter((i) => i.role !== "grouping");
      expect(validateQuestionLedger(broken).join("\n")).toContain("role=grouping");
    });
    it("使われない型がある", () => {
      const broken = clone();
      for (const q of broken.questions) q.analysisType = broken.analysisTypes[0].id;
      expect(validateQuestionLedger(broken).join("\n")).toContain("使う問いが無い");
    });
  });
});
