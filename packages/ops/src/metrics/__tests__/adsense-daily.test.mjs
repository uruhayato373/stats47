// AdSense の日別の記録を収益の明細にする変換の約束。欠けた日を 0 円にしないこと、
// 取得した日の 0 円は行なしで表すこと、見積りを確定と書かないことを固定する。
import { test } from "node:test";
import assert from "node:assert/strict";

import { adsenseBatches, adsensePausedBatch, contiguousRuns, parseAdsenseDailyCsv } from "../adsense-daily.mjs";
import { summarizePeriod } from "../revenue-rollup.mjs";

const observedAt = "2026-11-28T00:55:39.740Z";
const csv = [
  "DATE,ESTIMATED_EARNINGS,PAGE_VIEWS,IMPRESSIONS,CLICKS",
  "2026-11-15,117,1212,2803,25",
  "2026-11-16,0,900,1000,0",
  // 11-17 が欠けている
  "2026-11-18,120,1300,2900,20",
].join("\n");

test("日が飛んでいれば続いている範囲ごとに分け、欠けた日を取得範囲に入れない", () => {
  const batches = adsenseBatches(parseAdsenseDailyCsv(csv), { observedAt });
  assert.deepEqual(batches.map((b) => [b.start, b.end]), [["2026-11-15", "2026-11-16"], ["2026-11-18", "2026-11-18"]]);
  const docs = batches.map((b) => ({ schemaVersion: 1, channel: "adsense", month: "2026-11", coverage: [{ start: b.start, end: b.end, observedAt }], rows: b.rows }));
  assert.equal(summarizePeriod(docs, { channel: "adsense", start: "2026-11-15", end: "2026-11-18" }).revenueYen, null, "11-17 が欠けているので合計を出さない");
  assert.equal(summarizePeriod(docs, { channel: "adsense", start: "2026-11-15", end: "2026-11-16" }).revenueYen, 117);
});

test("0 の値は行にせず、収益は見積り (provisional) の earnings、量は quantity で書く", () => {
  const [first] = adsenseBatches(parseAdsenseDailyCsv(csv), { observedAt });
  const day16 = first.rows.filter((r) => r.date === "2026-11-16");
  assert.deepEqual(day16.map((r) => r.kind).sort(), ["impressions", "page-views"], "収益 0・クリック 0 は行にしない");
  const earnings = first.rows.find((r) => r.date === "2026-11-15" && r.kind === "earnings");
  assert.deepEqual(earnings, { date: "2026-11-15", channel: "adsense", productId: null, kind: "earnings", amountYen: 117, finality: "provisional", observedAt });
});

test("API の形の日付 (YYYYMMDD) も読み、読めない日付や値は止める", () => {
  assert.equal(adsenseBatches([{ DATE: "20261115", ESTIMATED_EARNINGS: "5" }], { observedAt })[0].start, "2026-11-15");
  assert.throws(() => adsenseBatches([{ DATE: "11/15", ESTIMATED_EARNINGS: "5" }], { observedAt }));
  assert.throws(() => adsenseBatches([{ DATE: "2026-11-15", ESTIMATED_EARNINGS: "abc" }], { observedAt }));
});

test("配信停止の期間は行なしの取得範囲 (0 円) で、続いた日付は 1 つの範囲にまとまる", () => {
  assert.deepEqual(adsensePausedBatch({ observedAt }), { channel: "adsense", start: "2026-08-29", end: "2026-10-10", rows: [], observedAt });
  assert.deepEqual(contiguousRuns(["2026-10-31", "2026-11-01", "2026-11-01", "2026-11-03"]), [{ start: "2026-10-31", end: "2026-11-01" }, { start: "2026-11-03", end: "2026-11-03" }]);
});
