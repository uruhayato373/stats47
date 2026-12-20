import assert from "node:assert/strict";
import test from "node:test";
import { collectHtml, trafficLines } from "../html-traffic.mjs";
import { mapQueries, mapCpu, legacyRankingQueries, legacyRankingCpu } from "../route-cpu.mjs";

test("地図だけの CPU は trigger で識別し、UA や URL は保存しない", () => {
  const queries = mapQueries({ from: 0, to: 86400000 });
  for (const { body } of queries) {
    assert.deepEqual(body.parameters.filters.map(f => [f.key, f.operation, f.value]),
      [["$workers.scriptName", "eq", "stats47"], ["$metadata.trigger", "eq", "GET /geo/map"]]);
  }
  const responses = { map: { result: { calculations: [
    { calculation: "count", aggregates: [{ value: 107578 }] },
    { calculation: "uniq($workers.event.request.url)", aggregates: [{ value: 86082 }] },
    { calculation: "sum($workers.cpuTimeMs)", aggregates: [{ value: 68417800 }] },
  ] } }, mapUa: { result: { calculations: [
    { calculation: "sum($workers.cpuTimeMs)", aggregates: [{ value: 63890440, groupKey: "secret" }] },
  ] } } };
  assert.deepEqual(mapCpu(responses, { cpuMs: 214962218 }), { status: "ok", requests: 107578, uniqueUrls: 86082,
    cpuMs: 68417800, cpuShare: 31.8, topUaShare: 93.4 });
  assert.equal(mapCpu({}, { cpuMs: 1 }).status, "unavailable");
  assert.equal(mapCpu(responses, { cpuMs: 0 }).status, "unavailable");
});

test("ホストとGET HTMLを固定し、全体と地図を別に集計する", async () => {
  const row = (count, clientDeviceType) => ({ count, dimensions: { clientCountryName: "CN", clientDeviceType } });
  let variables;
  const html = await collectHtml(async (_, v) => {
    variables = v;
    return { viewer: { zones: [{ site: [row(4, "desktop"), row(6, "mobile")], map: [row(3, "desktop")] }] } };
  }, "zone", "from", "to");
  assert.deepEqual(variables.f, { datetime_geq: "from", datetime_leq: "to", requestSource: "eyeball",
    clientRequestHTTPHost: "stats47.jp", clientRequestHTTPMethodName: "GET", edgeResponseContentTypeName: "html" });
  assert.deepEqual(variables.m, { ...variables.f, clientRequestPath: "/geo/map" });
  assert.equal(html.site.total, 10);
  assert.equal(html.map.total, 3);
  assert.match(trafficLines({ html }, null).join("\n"), /CN \| 10 \| — \| 4 \| 6 \| 3/);
});

test("権限不足、空応答、上限到達はゼロと報告しない", async () => {
  for (const gql of [async () => { throw Error("private"); }, async () => ({}),
    async () => ({ viewer: { zones: [{ site: Array(1000), map: [] }] } })]) {
    const html = await collectHtml(gql, "zone", "from", "to");
    assert.equal(html.status, "unavailable");
    assert.doesNotMatch(JSON.stringify(html), /private/);
    assert.match(trafficLines({ html }).join("\n"), /国別 HTML は取得不能/);
  }
});

test("市区町村の旧URLの実測ゼロと未取得を区別する", () => {
  const queries = legacyRankingQueries({ from: 0, to: 86400000 });
  assert.deepEqual(queries.map(q => q.body.parameters.filters.slice(1).map(f => f.value)),
    ["?page=", "?pref=", "?q="].map(part => ["stats47.jp/municipalities/ranking/", part]));
  const count = { calculation: "count", aggregates: [{value: 0}] };
  const cpu = { calculation: "sum($workers.cpuTimeMs)", aggregates: [{value: 0}] };
  assert.deepEqual(legacyRankingCpu({
    "legacy-page": { result: { calculations: [count, cpu] } },
    "legacy-q": { result: { calculations: [count] } },
  }), {page: {requests: 0, cpuMs: 0}, pref: null, q: null});
});
