import { describe, expect, it } from "vitest";
import { KINDLE_BOOKS } from "../book-catalog";
import { KDP_PORTFOLIO_POLICY, KDP_PUBLICATION_PLAN } from "../kdp-publishing-policy";

describe("KDP publication plan (2026-11-14 オーナー決定)", () => {
  it("企画カタログの冊数は KINDLE_BOOKS と一致する (出版目標ではない)", () => {
    expect(KINDLE_BOOKS).toHaveLength(KDP_PUBLICATION_PLAN.registeredCatalogCount);
  });

  it("各冊を公開日から 8 週で計測し、週の冊数上限を持たない", () => {
    expect(KDP_PUBLICATION_PLAN.cohortMeasurementWeeks).toBe(8);
    expect(KDP_PUBLICATION_PLAN).not.toHaveProperty("maxNewPublicationsPerWeek");
  });

  it("2026-12-03 に KDP を外したので、管理画面には出版保留 (paused) として出す", () => {
    // 管理画面が「型ごとに作り直して出す」を決定済みとして出し続けると、事業戦略 §3・§4.4 と食い違う
    expect(KDP_PORTFOLIO_POLICY.mode).toBe("paused");
    expect(KDP_PORTFOLIO_POLICY.title).not.toContain("作り直して出す");
  });

  it("型の接頭辞は重ならず、カタログの本に実在する", () => {
    const prefixes = KDP_PUBLICATION_PLAN.formats.map((format) => format.bookIdPrefix);
    expect(new Set(prefixes).size).toBe(prefixes.length);
    for (const prefix of prefixes) expect(KINDLE_BOOKS.some((book) => book.id.startsWith(prefix)), prefix).toBe(true);
    expect(prefixes).not.toContain("K-S1-");
  });

  it("1 冊ずつの明示承認は止める条件に残っている", () => {
    expect(KDP_PUBLICATION_PLAN.stopConditions.some((condition) => condition.includes("明示承認"))).toBe(true);
  });
});
