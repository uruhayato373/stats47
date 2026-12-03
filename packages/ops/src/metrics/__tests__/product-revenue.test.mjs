import test from "node:test";
import assert from "node:assert/strict";
import { weeklyProductRevenue } from "../product-revenue.mjs";
import { productRevenueLine } from "../nsm-revenue-lines.mjs";

/**
 * 商品の週次実売 (2026-09-30)。守りたいのは「欠測を ¥0 にしない」「KDP の見積りを合計に入れない」
 * 「note の月またぎを締め額で継ぐ」の 3 点。ココナラは 2026-10-19 の撤退で集計から外した。
 */
const WEEK = { weekStart: "2026-09-21", weekEnd: "2026-09-27" };
const kdpDays = (royaltyYen, paidOrders = 0, n = 7) =>
  Array.from({ length: n }, (_, i) => ({ channel: "kdp", date: `2026-09-${21 + i}`, royaltyYen, paidOrders }));
const history = (...entries) => ({ schemaVersion: 1, entries: entries.flat() });

test("KDP は 7 日分の見積りを表示するが合計には入れず、ココナラは集計しない", () => {
  const week = weeklyProductRevenue({
    revenueHistory: history(
      { channel: "coconala", date: "2026-09-27", cumulativeYen: 3500 },
      kdpDays(100, 1),
      { channel: "note", date: "2026-09-20", month: "2026-09", monthToDateYen: 500, closedMonths: {} },
      { channel: "note", date: "2026-09-26", month: "2026-09", monthToDateYen: 800, closedMonths: {} },
    ),
    ...WEEK,
  });
  assert.equal(week.status, "ok");
  assert.equal(week.channels.coconala, undefined);
  assert.equal(week.channels.kdp.yen, 700);
  assert.equal(week.channels.note.yen, 300);
  // KDP の見積り ¥700 は確定ロイヤリティではないので合計に入れない。注文数は件数に入れる
  assert.equal(week.yen, 300);
  assert.equal(week.channels.kdp.estimate, true);
});

test("KDP の日別が欠けた週・観測の無い note は判定不能にし、¥0 にしない", () => {
  const week = weeklyProductRevenue({
    revenueHistory: history(kdpDays(0, 0, 6)),
    ...WEEK,
  });
  assert.equal(week.status, "unmeasurable");
  assert.equal(week.yen, null);
  assert.match(week.channels.kdp.note, /6\/7/);
  assert.match(week.channels.note.note, /観測が無い/);
});

test("全チャネルの観測がそろった ¥0 の週は ¥0 と確定する", () => {
  const week = weeklyProductRevenue({
    revenueHistory: history(
      { channel: "note", date: "2026-09-20", month: "2026-09", monthToDateYen: 0, closedMonths: {} },
      { channel: "note", date: "2026-09-26", month: "2026-09", monthToDateYen: 0, closedMonths: {} },
      kdpDays(0),
    ),
    ...WEEK,
  });
  assert.equal(week.status, "ok");
  assert.equal(week.yen, 0);
  assert.equal(week.count, 0);
});

test("note は月をまたぐ週を前月の締め額で継ぎ、締め額が無ければ判定不能", () => {
  const monthEnd = { weekStart: "2026-09-28", weekEnd: "2026-10-04" };
  const base = { channel: "note", date: "2026-09-27", month: "2026-09", monthToDateYen: 1000, closedMonths: {} };
  const closed = weeklyProductRevenue({ revenueHistory: history(base,
    { channel: "note", date: "2026-10-04", month: "2026-10", monthToDateYen: 200, closedMonths: { "2026-09": 1300 } }), ...monthEnd });
  assert.equal(closed.channels.note.yen, 300 + 200);
  const open = weeklyProductRevenue({ revenueHistory: history(base,
    { channel: "note", date: "2026-10-04", month: "2026-10", monthToDateYen: 200, closedMonths: {} }), ...monthEnd });
  assert.equal(open.channels.note.status, "unmeasurable");
});

test("台帳に今週の記録が無いとき、NSM の商品行は日次履歴の内訳を出す", () => {
  const line = productRevenueLine({
    ledger: { observations: [] }, liveProductCount: 3, ...WEEK,
    revenueHistory: history(kdpDays(0, 0, 3)),
  });
  assert.match(line, /判定不能.*KDP 判定不能（日別の観測 3\/7 日）/);
  assert.doesNotMatch(line, /ココナラ/);
});

test("note の売上 API は今月と締め済み月だけを読み、再確認切れは値を作らず止める", async () => {
  const { parseNoteSales } = await import("../../measurement/report-parsers.mjs");
  const body = { data: { start_date: "2026/09/01", total_current_month_sales: 600, unpaid_sales_total: 900,
    total_sales: [{ date: "202607", sales: 300 }, { date: "202606", sales: 300 }] } };
  assert.deepEqual(parseNoteSales(body, "2026-09-30"),
    { date: "2026-09-30", month: "2026-09", monthToDateYen: 600, closedMonths: { "2026-07": 300, "2026-06": 300 } });
  assert.throws(() => parseNoteSales({ error: { code: "user_verification_needed" } }, "2026-09-30"), /verification_required/);
  assert.throws(() => parseNoteSales({ data: { start_date: "2026/09/01", total_sales: [] } }, "2026-09-30"), /report_schema_changed/);
});

// 意図: 週 1 回の取得では revenue-history が週に 1 点しか増えず、KDP は永久に 7/7 日にならない (2026-12-02 に判定不能が続いた)。
// 日 × 商品の明細がその週を覆えば明細から出し、覆わない週だけ従来の履歴に戻る。
test("明細が週の 7 日を覆うチャネルは明細から出し、覆わないチャネルは履歴に戻る", () => {
  const at = "2026-10-01T00:00:00Z";
  const daily = [
    { schemaVersion: 1, channel: "kdp", month: "2026-09", coverage: [{ start: "2026-09-01", end: "2026-09-30", observedAt: at }],
      rows: [
        { date: "2026-09-22", channel: "kdp", productId: "K-S1-01", kind: "paid-orders", quantity: 2, finality: "provisional", marketplace: "Amazon.co.jp", observedAt: at },
        { date: "2026-09-22", channel: "kdp", productId: "K-S1-01", kind: "royalty-estimate", amountYen: 400, finality: "provisional", marketplace: "Amazon.co.jp", observedAt: at },
      ] },
    // note は 9/21〜9/24 しか覆わない (7 日に足りない)
    { schemaVersion: 1, channel: "note", month: "2026-09", coverage: [{ start: "2026-09-21", end: "2026-09-24", observedAt: at }], rows: [] },
  ];
  const week = weeklyProductRevenue({
    revenueHistory: history(
      { channel: "note", date: "2026-09-20", month: "2026-09", monthToDateYen: 500, closedMonths: {} },
      { channel: "note", date: "2026-09-26", month: "2026-09", monthToDateYen: 800, closedMonths: {} },
    ),
    ...WEEK,
    daily,
  });
  assert.equal(week.channels.kdp.status, "ok", "履歴に KDP の日は 1 つも無いが、明細で 7 日そろう");
  assert.equal(week.channels.kdp.yen, 400);
  assert.equal(week.channels.kdp.count, 2);
  assert.equal(week.channels.kdp.estimate, true, "明細から出しても見積りは合計の外");
  assert.equal(week.channels.note.yen, 300, "明細が足りない note は履歴の差分に戻る");
  assert.equal(week.yen, 300);
  assert.equal(week.count, null, "履歴から出した note の件数は分からないので、合計の件数は出さない");
  // 明細が無ければ従来どおり判定不能 (欠測を 0 にしない)
  assert.equal(weeklyProductRevenue({ revenueHistory: history(), ...WEEK }).channels.kdp.status, "unmeasurable");
});
