// ASP の月の成果から明細を作る約束。A8 は stats47 だけの日別が取れないので、
// 発生 0 円の月だけを「取得して 0 円だった日」として書き、0 円でない月や読めない月は書かない (欠測を 0 にしない)。
import { test } from "node:test";
import assert from "node:assert/strict";

import { a8SiteSummaryInput, zeroMonthBatch } from "../asp-daily.mjs";

test("発生 0 円の月は、月初から観測日 (JST) の前日までを行なしで書く", () => {
  // 2026-11-27T23:46Z は JST で 11-28 08:46。終わった日は 11-27 まで
  const row = { period: "202611-202611", grossRevenueYen: 0, fetchedAt: "2026-11-27T23:46:30.800Z" };
  assert.deepEqual(zeroMonthBatch(a8SiteSummaryInput(row)).batch,
    { channel: "a8", start: "2026-11-01", end: "2026-11-27", rows: [], observedAt: "2026-11-27T23:46:30.800Z" });
});

test("月が終わってから観測した月は、月末までで止める", () => {
  const { batch } = zeroMonthBatch({ channel: "rakuten", month: "2026-10", occurredYen: 0, observedAt: "2026-11-05T00:00:00Z" });
  assert.equal(batch.end, "2026-10-31");
});

test("発生額がある月・読めない月・まだ 1 日も終わっていない月は書かない", () => {
  assert.equal(zeroMonthBatch({ channel: "a8", month: "2026-10", occurredYen: 1200, observedAt: "2026-10-20T00:00:00Z" }).batch, null);
  assert.equal(zeroMonthBatch({ channel: "a8", month: "2026-10", occurredYen: null, observedAt: "2026-10-20T00:00:00Z" }).batch, null);
  assert.equal(zeroMonthBatch({ channel: "a8", month: "2026-12", occurredYen: 0, observedAt: "2026-11-30T16:00:00Z" }).batch, null, "JST 12-01 01:00 の観測");
  assert.equal(zeroMonthBatch(a8SiteSummaryInput({ period: "202610-202611", grossRevenueYen: 0, fetchedAt: "2026-11-20T00:00:00Z" })).batch, null, "2 か月分の行は 1 か月に割れない");
});

test("複数の月の通算が 0 円なら範囲の全日を 0 円にし、通算に発生があれば書かない", async () => {
  const { zeroRangeBatch } = await import("../asp-daily.mjs");
  const at = "2026-12-02T10:48:59.067Z"; // JST 12-02 19:48。終わった日は 12-01 まで
  assert.deepEqual(zeroRangeBatch({ channel: "a8", startMonth: "2026-08", endMonth: "2026-12", occurredYen: 0, observedAt: at, evidenceSha256: "a".repeat(64) }).batch,
    { channel: "a8", start: "2026-08-01", end: "2026-12-01", rows: [], observedAt: at, evidenceSha256: "a".repeat(64) });
  assert.equal(zeroRangeBatch({ channel: "a8", startMonth: "2026-08", endMonth: "2026-12", occurredYen: 500, observedAt: at }).batch, null);
  assert.equal(zeroRangeBatch({ channel: "a8", startMonth: "2026-12", endMonth: "2026-08", occurredYen: 0, observedAt: at }).batch, null, "月の順が逆");
});
