import { describe, expect, it } from "vitest";
import { indexCoverage, stale, submittedHistory } from "@/lib/server/index-coverage";

describe("検索インデックス", () => {
  it("取得失敗は比較から除き、内訳の差を消さず未計測とゼロを区別する", () => {
    const row = { status: "captured", indexed: 80, "not-indexed": 20, "noindex-excluded": 12,
      "discovered-not-indexed": 6, "crawled-not-indexed": 0, "not-found-404": 0, redirect: 0,
      "redirect-error": 0, "server-error-5xx": 0, "soft-404": 0, "robots-blocked": 0 };
    const history = submittedHistory([{ ...row, date: "2026-12-10", status: "failed" },
      { ...row, date: "2026-12-02" }, { ...row, date: "2026-11-21", "robots-blocked": "" }]);
    expect(history).toHaveLength(2);
    expect(history[0].remainder).toBeNull();
    expect(history[1]).toMatchObject({ rate: "80.0%", remainder: 2, missing: 20 });
  });
  it("送信済みの詳細は同じ週・同じ取得日・同じ件数のときだけ使う", () => {
    const row = { week: "2026-W47", date: "2026-11-21", status: "captured", indexed: 1, "not-indexed": 2 };
    const detail = { ...row, view: "ALL_SUBMITTED_URLS", totals: { "noindex-excluded": 2 },
      index_status: { date: "2026-11-16", indexed: 1, not_indexed: 2 }, validation: { "noindex-excluded": "開始" } };
    const reports = new Map([[row.week, detail]]);
    expect(submittedHistory([row], reports)[0].counts[0]).toMatchObject({ validation: "開始", value: 2 });
    expect(submittedHistory([{ ...row, indexed: 2 }], reports)[0].asOf).toBeUndefined();
    expect(submittedHistory([{ ...row, date: "2026-11-22" }], reports)[0].counts[0].value).toBeNull();
  });
  it("8日を超える観測と欠測を明示する", () => {
    expect(stale("2026-12-02", "2026-12-10")).toBe(false);
    expect(stale("2026-12-02", "2026-12-11")).toBe(true);
    expect(stale(undefined, "2026-12-11")).toBe(true);
  });
  it("追跡対象・固定分・再検査を台帳から重複なしに読む", () => {
    const data = indexCoverage();
    expect(data.rows.length).toBeGreaterThan(0);
    expect(data.rows.filter(r => r.fixed)).toHaveLength(data.fixedCount);
    const paths = [...data.rows, ...data.rechecked].map(r => r.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(data.rows.every(r => !r.check || r.path === r.check.path)).toBe(true);
  });
});
