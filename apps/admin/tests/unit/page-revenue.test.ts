import { afterEach, describe, expect, it, vi } from "vitest";

const read = vi.hoisted(() => vi.fn());
vi.mock("@stats47/ops/metrics/private-page-revenue.mjs", () => ({ readPageRevenue: read }));

import { pagesForShare } from "@/lib/page-share";
import { pagePortfolio } from "@/lib/server/page-revenue";
import { hasError } from "@/lib/server/state-io";

/**
 * ページ別の収益は非公開の保存先にあり、接続設定の無い起動では読めない。
 * 読めたときは同じ行に検索・閲覧・収益が並び、読めないときは 0 円でなく「読めない理由」を返すことを固定する。
 */
afterEach(() => {
  vi.resetModules();
  read.mockReset();
});

describe("ページ別の検索・閲覧・収益", () => {
  it("読めた収益を、検索と国内PVのある同じページの行に付け、記録の無いページは 0 円にしない", async () => {
    read.mockResolvedValue([{ page_id: "ranking:inbound-visitors-by-destination", page_views: 200, ad_impressions: 10, revenue_yen: 12.5 }]);
    const data = await pagePortfolio("2026-W51");
    if (hasError(data)) throw new Error(data.error);
    const row = data.rows.find((r) => r.path === "/ranking/inbound-visitors-by-destination");
    expect(row).toMatchObject({ yen: 12.5, pv: 200, rpm: 62.5 });
    expect(row?.clicks).toBeGreaterThan(0);
    expect(row?.jp).toBeGreaterThan(0);
    expect(data.hasRevenue).toBe(true);
    expect(data.rows.find((r) => r.path === "/")?.yen).toBeNull();
    // 検索と国内PVは同じ 28 日の長さで並べる
    expect([data.searchPeriod.windowDays, data.days.windowDays]).toEqual([28, 28]);
  });

  it("接続できないときは理由を返し、収益を空欄にしたまま検索と閲覧は出す", async () => {
    read.mockRejectedValue(new Error("接続設定を確認"));
    const data = await pagePortfolio("2026-W50");
    if (hasError(data)) throw new Error(data.error);
    expect(data).toMatchObject({ unavailable: "接続設定を確認", hasRevenue: false });
    expect(data.rows.some((r) => (r.clicks ?? 0) > 0)).toBe(true);
  });
});

it("合計の 80% に届くページ数を数える。記録の無いページは数えず、合計が 0 なら出さない", () => {
  expect(pagesForShare([5, null, 70, 15, 10])).toBe(2);
  expect(pagesForShare([80, 20])).toBe(1);
  expect(pagesForShare([0, null])).toBeNull();
});
