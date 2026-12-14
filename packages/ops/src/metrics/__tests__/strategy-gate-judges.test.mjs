import assert from "node:assert/strict";
import test from "node:test";

import { judgeAdsenseMeasurementGate, judgeProductExpansionGate, judgeTrafficGate, parseTrafficGates, TRAFFIC_PASS_PHASE } from "../strategy-gate-judges.mjs";

const TABLE = {
  header: ["Phase", "到達ゲート", "中心課題"],
  rows: [
    ["T1 基盤固め", "月3万 PV かつ GSC finalized7d 4,000 clicks/週", "是正"],
    ["T2 供給拡大", "月10万 PV", "拡張"],
    ["T3 スケール", "月30万 PV", "展開"],
    ["T4 100万PV", "月100万 PV", "組み合わせ"],
  ],
};
const GATES = parseTrafficGates(TABLE);
const judge = (over) => judgeTrafficGate({ gates: GATES, week: "2026-W46", pageviews28d: 60_000, weeklyClicks: 5_000, ...over });

test("表の閾値を読む。列や段階が変わったら読まずに落とす", () => {
  assert.deepEqual(GATES.map((g) => [g.phase, g.monthlyPv, g.weeklyClicks]), [
    ["T1", 30_000, 4_000], ["T2", 100_000, null], ["T3", 300_000, null], ["T4", 1_000_000, null],
  ]);
  assert.throws(() => parseTrafficGates(null), /表が無い/);
  assert.throws(() => parseTrafficGates({ ...TABLE, rows: TABLE.rows.slice(1) }), /T1〜T4 でない/);
  assert.throws(() => parseTrafficGates({ ...TABLE, rows: [["T1", "未定"]] }), /読めない/);
});

test("月間の閾値は 28/30 倍して比べ、T1 は検索クリックも満たすまで到達にしない", () => {
  assert.equal(judge({ pageviews28d: 28_000, weeklyClicks: 4_000 }).reached, "T1");
  assert.equal(judge({ pageviews28d: 27_999 }).reached, null);
  assert.equal(judge({ weeklyClicks: 3_999 }).reached, null);
  assert.equal(judge({ pageviews28d: 93_333 }).reached, "T2");
});

test("通過とする段階が未決の間は、どの段階を選んでも同じ結論のときだけ通過・未達を出す", () => {
  assert.equal(TRAFFIC_PASS_PHASE, null);
  assert.equal(judge({ weeklyClicks: 3_401 }).state, "fail");
  assert.equal(judge({ pageviews28d: 1_000_000 }).state, "pass");
  const between = judge({});
  assert.equal(between.state, "no-source");
  assert.match(between.note, /T1 まで到達。次の T2 は 28日 PV 60,000 \/ 93,333。どの段階を通過とするかは未決/);
  assert.equal(judge({ passPhase: "T1" }).state, "pass");
  assert.equal(judge({ passPhase: "T2" }).state, "fail");
});

test("記録が欠けていれば未達にせず保留する", () => {
  assert.equal(judge({ pageviews28d: null }).state, "no-source");
  assert.equal(judge({ weeklyClicks: null }).state, "no-source");
  assert.match(judge({ weeklyClicks: null }).note, /保留/);
});

test("商品横展開は pilot の全行に指標・判定日・停止条件がそろったときだけ通過", () => {
  const ok = { title: "A", metricCount: 1, hasJudgeRule: true, stopCriterion: "8 週で 0 件ならやめる" };
  assert.equal(judgeProductExpansionGate([ok]).state, "pass");
  const fail = judgeProductExpansionGate([ok, { ...ok, title: "B", stopCriterion: null, hasJudgeRule: false }]);
  assert.equal(fail.state, "fail");
  assert.deepEqual(fail.lacking, ["B: 判定日・停止条件なし"]);
  assert.equal(judgeProductExpansionGate([]).state, "no-source");
});

test("計測: AdSense の内訳 3 本に判定日の 2 週前までの行があれば通過、1 本でも古いか読めなければ未達", () => {
  const fresh = { label: "page type", weeks: ["2026-W48", "2026-W49"] };
  const asOf = "2026-12-13T00:00:00Z"; // 2026-W50
  const pass = judgeAdsenseMeasurementGate({ breakdowns: [fresh, { ...fresh, label: "device" }, { ...fresh, label: "placement" }], asOf });
  assert.equal(pass.state, "pass");
  assert.match(pass.note, /page type 2026-W49/);
  const stale = judgeAdsenseMeasurementGate({ breakdowns: [fresh, { label: "device", weeks: ["2026-W45"] }, { label: "placement", weeks: null }], asOf });
  assert.equal(stale.state, "fail");
  assert.match(stale.note, /device: 最新が 2026-W45 で 5 週前/);
  assert.match(stale.note, /placement: 記録を読めない/);
  assert.equal(judgeAdsenseMeasurementGate({ breakdowns: [], asOf }).state, "no-source");
});
