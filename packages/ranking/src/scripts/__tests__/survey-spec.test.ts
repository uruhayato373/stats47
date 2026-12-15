import { describe, expect, it } from "vitest";

import { buildSurveySpecs, sortByDemand, summarizeGaps, type SpecMetricInput, type SurveySpecInputs } from "../lib/survey-spec";

/**
 * 調査ごとの仕様と欠けの一覧の契約 (SURVEY-SPEC-EXPAND-01 段 1)。
 *
 * 守りたいのは (1) 読者に見えない調査 (公開中の指標なし) を欠けに数えないこと、
 * (2) 「書かれていない」を欠けにし、指標の定義から推測した値で埋めたことにしないこと、
 * (3) 年度と暦年の混在を見落とさないこと (水害統計は 9 指標とも年度と誤って宣言されていた)。
 */

const metric = (over: Partial<SpecMetricInput>): SpecMetricInput => ({
  key: "m",
  surveyIds: ["s1"],
  isActive: true,
  unit: "人",
  yearFormat: "calendar",
  entities: ["prefecture"],
  years: { years: [2010, 2015, 2020] },
  ...over,
});

const inputs = (over: Partial<SurveySpecInputs>): SurveySpecInputs => ({
  metrics: [metric({})],
  master: [{ id: "s1", name: "調査1", organization: "省", url: null }],
  editorial: [],
  calendar: [],
  taxonomy: [],
  portfolio: [],
  ...over,
});

describe("buildSurveySpecs", () => {
  it("台帳に何も無い公開中の調査は、編集情報・仕様・公表暦・テーマ・ブログが欠けになる", () => {
    const [spec] = buildSurveySpecs(inputs({}));
    expect(spec.gaps).toEqual(["editorial", "spec", "release-calendar", "theme", "blog"]);
  });

  it("年の間隔が 5 年と読めても、編集情報に仕様が書かれていなければ仕様は欠けのまま", () => {
    const [spec] = buildSurveySpecs(inputs({ editorial: [{ surveyId: "s1" }] }));
    expect(spec.observedIntervalYears).toBe(5);
    expect(spec.editorial.spec).toBeNull();
    expect(spec.gaps).toContain("spec");
    expect(spec.gaps).not.toContain("editorial");
  });

  it("仕様の期間と指標の年の型が食い違うと欠けに出す (水害統計は暦年の調査で 9 指標とも年度だった)", () => {
    const withSpec = (period: string, yearFormat: "fiscal" | "calendar") =>
      buildSurveySpecs(
        inputs({ metrics: [metric({ yearFormat })], editorial: [{ surveyId: "s1", spec: { method: "administrative", frequency: "annual", period } }] }),
      )[0].gaps.includes("year-format-conflict");
    expect(withSpec("calendar-year", "fiscal")).toBe(true);
    expect(withSpec("point-in-time", "fiscal")).toBe(true);
    expect(withSpec("fiscal-year", "calendar")).toBe(true);
    expect(withSpec("fiscal-year", "fiscal")).toBe(false);
    expect(withSpec("calendar-year", "calendar")).toBe(false);
    expect(withSpec("other", "fiscal")).toBe(false);
  });

  it("3月31日・4月1日の時点の調査は、年度で呼ぶ指標があっても食い違いにしない (都市計画は令和6年3月31日現在が2023年度)", () => {
    const conflictAt = (referenceDate: string) =>
      buildSurveySpecs(
        inputs({
          metrics: [metric({ yearFormat: "fiscal" })],
          editorial: [{ surveyId: "s1", spec: { method: "administrative", frequency: "annual", period: "point-in-time", referenceDate } }],
        }),
      )[0].gaps.includes("year-format-conflict");
    expect(conflictAt("調査実施年の3月31日現在")).toBe(false);
    expect(conflictAt("毎年4月1日現在")).toBe(false);
    expect(conflictAt("毎年10月1日現在")).toBe(true);
  });

  it("別 ID の調査は、ハブの ID に書いた編集情報を使う (家計調査の household-survey)", () => {
    const [spec] = buildSurveySpecs(inputs({ editorial: [{ surveyId: "hub" }], hubAliases: { s1: "hub" } }));
    expect(spec.gaps).not.toContain("editorial");
  });

  it("公開中の指標が無い調査は欠けを数えない", () => {
    const [spec] = buildSurveySpecs(inputs({ metrics: [metric({ isActive: false })] }));
    expect(spec.metricCount).toBe(1);
    expect(spec.activeMetricCount).toBe(0);
    expect(spec.gaps).toEqual([]);
    expect(summarizeGaps([spec]).byKind.editorial).toBe(0);
  });

  it("同じ調査に年度と暦年の指標が混ざると欠けに出し、未宣言は別に数える", () => {
    const [spec] = buildSurveySpecs(
      inputs({
        metrics: [metric({ key: "a", yearFormat: "fiscal" }), metric({ key: "b" }), metric({ key: "c", yearFormat: undefined })],
      }),
    );
    expect(spec.yearFormats).toEqual({ fiscal: 1, calendar: 1, plain: 0, undeclared: 1 });
    expect(spec.gaps).toEqual(expect.arrayContaining(["year-format-mixed", "year-format-undeclared"]));
  });

  it("主出典でなくても、結ばれている調査の指標として数える", () => {
    const specs = buildSurveySpecs(
      inputs({
        metrics: [metric({ surveyIds: ["s1", "s2"] })],
        master: [
          { id: "s1", name: "調査1", organization: null, url: null },
          { id: "s2", name: "調査2", organization: null, url: null },
        ],
      }),
    );
    expect(specs.map((s) => s.activeMetricCount)).toEqual([1, 1]);
  });

  it("年の範囲は from/to と列挙を合わせて取り、all だけなら null", () => {
    const ranged = buildSurveySpecs(inputs({ metrics: [metric({ years: { from: 1990, to: 2000 } }), metric({ key: "b" })] }))[0];
    expect(ranged.yearRange).toEqual({ from: 1990, to: 2020 });
    const all = buildSurveySpecs(inputs({ metrics: [metric({ years: "all" })] }))[0];
    expect(all.yearRange).toBeNull();
    expect(all.observedIntervalYears).toBeNull();
  });
});

describe("sortByDemand", () => {
  it("表示回数、次に公開中の指標の数の多い順に並べる", () => {
    const specs = buildSurveySpecs(
      inputs({
        metrics: [metric({ surveyIds: ["a"] }), metric({ key: "x", surveyIds: ["b"] }), metric({ key: "y", surveyIds: ["b"] }), metric({ key: "z", surveyIds: ["c"] })],
        master: ["a", "b", "c"].map((id) => ({ id, name: id, organization: null, url: null })),
        portfolio: [{ surveyId: "c", lifecycleStatus: "observe", liveItemCount: 1, metrics: { gsc: { impressions: 9 } } }],
      }),
    );
    expect(sortByDemand(specs).map((s) => s.surveyId)).toEqual(["c", "b", "a"]);
  });
});
