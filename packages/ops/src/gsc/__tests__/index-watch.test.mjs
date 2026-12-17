import test from "node:test";
import assert from "node:assert/strict";
import { inspectionRows, pairedChange, publicCheck, publicTargets, recordInspection, startWatch } from "../lib/index-watch.mjs";
import { readHtmlIndexSignals } from "../coverage-policy.mjs";
import { fetchSitemapKeys } from "../lib/coverage-sitemap.mjs";
import { fixedRankingPaths, remediationSample, rotationSample, quotasFor, capUrls } from "../lib/url-inspection-core.cjs";

const origin = "https://stats47.jp";
const url = origin + "/ranking/a";
const day = "2026-12-12";
const csv = values => inspectionRows("url,verdict,coverageState\n" + values.map(([key, verdict]) =>
  origin + "/ranking/" + key + "," + verdict + ',"検出,未登録"').join("\n"));

test("登録の変化は両日とも判定があるURLだけ。入れ替わりと失敗を含めない", () => {
  const before = csv([["a","NEUTRAL"],["b","PASS"],["c","FAIL"],["d","PASS"],["e","PASS"],["f","NEUTRAL"]]);
  const after = csv([["a","PASS"],["b","NEUTRAL"],["c","FAIL"],["e","ERROR"],["g","PASS"],["f","PARTIAL"]]);
  assert.deepEqual(pairedChange(before, after), { matched: 3, gained: 1, lost: 1 });
  const watch = startWatch(day, before);
  assert.equal(watch.targets.length, 3);
  assert.equal(watch.targets[0].initial, "検出,未登録");
  recordInspection(watch, day, before);
  recordInspection(watch, "2026-12-19", after, { day, rows: before });
  recordInspection(watch, "2026-12-19", after);
  recordInspection(watch, day, before);
  assert.equal(watch.history.length, 2);
  assert.deepEqual(watch.history[1], { day: "2026-12-19", checked: 2, indexed: 1, fixedChecked: 2, fixedIndexed: 1,
    pair: { from: day, matched: 3, gained: 1, lost: 1 } });
  assert.throws(() => csv([["a","PASS"],["a","FAIL"]]), /重複/);
});

test("既定500件で固定50件と旧・現行各25件を確保し、重複と大量タグで巡回が消えない", () => {
  const list = (name, size) => Array.from({ length: size }, (_, i) => origin + "/" + name + "/" + i);
  const targets = list("ranking",235).map(u => ({path: new URL(u).pathname}));
  const fixed = fixedRankingPaths(targets).map(path => origin + path);
  const first = remediationSample([fixed[0] + "#a", ...list("ranking",800)], fixed, quotasFor(500).remediation, day);
  assert.equal(fixed.length,50);
  assert.deepEqual(first.slice(0,50),fixed);
  assert.equal(first.length,250);
  const ordered = [...first,...list("page",180)];
  const { retired, active, tagUrls } = rotationSample(ordered,
    { gone: list("old",400), known: list("ranking",1000), tags: list("tag",74) },500,day);
  assert.deepEqual([retired.length, active.length, tagUrls.length], [25,25,20]);
  assert.equal(capUrls([...ordered,...retired,...active,...tagUrls],500).urls.length,500);
});

test("サイトマップの一部しか読めないときに掲載外と判定しない", async () => {
  const run = (child, body) => fetchSitemapKeys({fetchImpl: async u => new Response(u.endsWith("sitemap.xml")
    ? "<sitemapindex><sitemap><loc>" + child + "</loc></sitemap></sitemapindex>" : body)});
  const complete = "<urlset><url><loc>" + url + "</loc></url></urlset>";
  assert.equal(await run(origin + "/1.xml", "<urlset>"), null);
  assert.equal(await run("https://example.org/1.xml", complete), null);
  assert.deepEqual(await run(origin + "/1.xml", complete), new Set([url]));
});

test("過去の404は現役だけ再検査し、公開200でも登録を妨げる指定を検出", () => {
  const other = origin + "/blog/a";
  const sitemap = new Set([url, other]);
  const queue = [url, other, origin + "/gone"].map(url => ({ url, gsc_category: "not-found-404" }));
  assert.deepEqual([...publicTargets({targets:[{path:"/ranking/a"}]}, queue, sitemap)], [[url,"ranking"],[other,"not-found-404"]]);
  const signals = readHtmlIndexSignals('<meta content="none" name="googlebot">');
  assert.deepEqual(publicCheck({status:200,signals:{...signals,canonical:other}}, url, sitemap).issues, ["noindex","canonical相違"]);
  assert.equal(readHtmlIndexSignals("", "otherbot: noindex").robotsNoindex, false);
  assert.equal(readHtmlIndexSignals("", "googlebot: noindex").robotsNoindex, true);
  assert.deepEqual(publicCheck({status:0}, url, sitemap).issues, ["取得不能"]);
});

test("修正後の再クロールと登録を両方確認するまでソフト404を追跡", () => {
  const watch = { baseline: day, history: [], targets: [], repairs: [{ path: "/ranking/a", deployed: "2026-10-16T13:38:43Z" }] };
  const rows = csv([["a","PASS"]]);
  assert.deepEqual(remediationSample([url], [], 10, day, [url]), [url]);
  rows.get(url).lastCrawlTime = "2026-10-16T10:00:00Z";
  recordInspection(watch, day, rows);
  assert.equal(watch.repairs[0].confirmed, false);
  rows.get(url).lastCrawlTime = "2026-10-17T08:00:00Z";
  recordInspection(watch, day, rows);
  assert.equal(watch.repairs[0].confirmed, true);
  recordInspection(watch, "2026-12-19", new Map());
  assert.equal(watch.repairs[0].day, day);
});
