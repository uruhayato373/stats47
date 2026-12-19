import assert from "node:assert/strict";
import test from "node:test";
import { trafficWatch, trafficSummary } from "../traffic-watch.mjs";

const periods = {
  previous7d: { periodStart: "2026-12-01", periodEnd: "2026-12-07" },
  finalized7d: { periodStart: "2026-12-08", periodEnd: "2026-12-14" },
};
const days = Array.from({ length: 14 }, (_, i) => String(i + 1).padStart(2, "0"));
const path = "/ranking/annual-sunshine-duration";
function clientFor(count = 14, limited = false) {
  return { properties: { runReport: async ({ requestBody }) => {
    const jp = requestBody.dimensions.some(d => d.name === "landingPage");
    const rows = days.slice(0, count).map(day => ({
      dimensionValues: [`202612${day}`, ...(jp ? [path] : ["GB", "mobile", "(direct) / (none)", "/municipalities/private"])]
        .map(value => ({ value })),
      metricValues: (jp ? [+day > 7 ? "1" : "2"] : ["3", "1"]).map(value => ({ value })),
    }));
    return { data: { rows, rowCount: rows.length, metadata: { dataLossFromOtherRow: limited } } };
  } } };
}

test("APIキーがなくても2週の国内入口・海外PVが残る。参照元や個別の閲覧URLは記録しない", async () => {
  const report = await trafficWatch({ client: clientFor(), periods });
  assert.equal(report.bing.reason, "missing-key");
  assert.deepEqual(report.domestic.map(p => p.sessions), [14, 7]);
  assert.equal(report.foreign[1].countries.GB.direct, 21);
  assert.equal(report.foreign[1].countries.GB.municipalities, 21);
  assert.equal(report.foreign[1].countries.GB.ads, 7);
  assert.equal(report.foreign[1].countries.CN, null);
  assert.doesNotMatch(JSON.stringify(report), /private|\(direct\)/);
  assert.match(trafficSummary(report), /annual-sunshine-duration -7/);
});

test("欠測・高カーディナリティ・外部エラーを0や改善と判定しない", async () => {
  for (const client of [clientFor(13), clientFor(14, true)]) {
    const result = await trafficWatch({ client, periods, key: "private", request: async url => { throw Error(url.href); } });
    assert.match(trafficSummary(result), /ランキング入口 欠測/);
    assert.doesNotMatch(JSON.stringify(result), /private/);
  }
});

test("Bing全体は日付の揃った週だけ、ページは対象ホストとURLだけ。ページ失敗でも全体を保持", async () => {
  for (const valid of [true, false]) {
    const request = async url => {
      const pages = url.pathname.endsWith("/GetPageStats");
      if (pages && !valid) return { ok: false };
      return { ok: true, json: async () => ({ d: days.map(day => ({
        Date: `/Date(${Date.parse("2026-12-" + day + "T08:00:00Z")}-0800)/`,
        Clicks: 2, Impressions: 50, AvgImpressionPosition: 5,
        Query: "https://stats47.jp" + path + (day === "14" ? "" : "?private"),
      })) }) };
    };
    const { bing } = await trafficWatch({ periods, client: clientFor(), key: "private", request });
    assert.equal(bing.site[1].ctrPct, 4);
    assert.equal(bing.site[0].clicks, 14);
    if (valid) assert.equal(bing.pages.observations.length, 1);
    else assert.equal(bing.pages.status, "unavailable");
    assert.doesNotMatch(JSON.stringify(bing), /private/);
  }
});
