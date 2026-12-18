// 掲載面 (ページ種別の内訳) の分類。市区町村ランキング・調査・地図が「その他」に埋もれて広告収益を比べられなかった
// (REGIONAL-AD-YIELD-01)。掲載面はページ種別を壊さずに分けるので、親で足すと元の値に戻ることを固定する。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";

import {
  PAGE_SURFACES,
  PAGE_SURFACE_PARENT,
  PAGE_TYPES,
  aggregateByPageSurface,
  aggregateByPageType,
  classifyPageSurface,
  classifyPageType,
} from "../page-type.mjs";
import { attachSearchToPageSurfaces, buildPageSurfaceRows, buildPageTypeRows, markdownPageSurfaceSection, summarizePageSurfaceWindow, upsertPageSurfaceHistory, PAGE_SURFACE_LABELS } from "../lib/adsense-page-types.mjs";

const slug = readdirSync(new URL("../../../../../data/themes/catalogs/", import.meta.url)).find((f) => f.endsWith(".json")).slice(0, -5);

const CASES = [
  ["/", "home"],
  ["/search?q=a", "search"],
  ["/ranking/total-population", "pref-ranking"],
  ["/ranking/total-population/?norm=per-capita#top", "pref-ranking"],
  ["/blog/some-article", "blog"],
  [`/themes/${slug}`, "theme-national"],
  [`/areas/13000/${slug}`, "theme-pref"],
  [`/areas/13000/${slug}/cities`, "theme-pref"],
  [`/municipalities/themes/${slug}`, "theme-muni"],
  [`/areas/22000/cities/22212/${slug}`, "theme-city"],
  ["/areas/13000", "area-pref"],
  ["/areas/13000/", "area-pref"],
  ["/areas/22000/cities/22212", "area-city"],
  ["/areas/13000/cities", "area-other"],
  ["/municipalities/ranking/manufacturing-shipment-amount", "muni-ranking-national"],
  ["/municipalities/ranking/manufacturing-shipment-amount/23", "muni-ranking-pref"],
  ["/survey/census", "survey"],
  ["/geo/datasets/N02", "geo-data"],
  ["/geo/data-catalog", "geo-data"],
  ["/geo/data/population-flood-risk/13", "geo-data"],
  ["/geo/population-flood-risk", "geo-analysis"],
  ["/geo/population-flood-risk/13/exposure", "geo-analysis"],
  ["/category/population", "category"],
  // 一覧・固定ページ・旧 URL は内訳を作らず「その他」に残す
  ["/ranking", "other-rest"],
  ["/survey", "other-rest"],
  ["/geo", "other-rest"],
  ["/municipalities", "other-rest"],
  ["/municipalities/ranking", "other-rest"],
  ["/about", "other-rest"],
  ["/ranking/a/b", "other-rest"],
];

test("市区町村ランキング・調査・地図を別の掲載面に分け、一覧や固定ページはその他に残す", () => {
  for (const [path, surface] of CASES) assert.equal(classifyPageSurface(path), surface, path);
});

test("どの URL でも掲載面の親はページ種別と一致する (旧分類へ足し戻せる)", () => {
  for (const [path] of [...CASES, [""], ["/x?y"], ["https://stats47.jp/ranking/a"]]) {
    assert.equal(PAGE_SURFACE_PARENT[classifyPageSurface(path)], classifyPageType(path), path);
  }
  for (const bad of [null, undefined, 3]) assert.equal(classifyPageSurface(bad), "other-rest");
  assert.deepEqual([...new Set(Object.values(PAGE_SURFACE_PARENT))].sort(), [...PAGE_TYPES].sort());
  assert.deepEqual(Object.keys(PAGE_SURFACE_LABELS).sort(), [...PAGE_SURFACES].sort());
});

test("掲載面の合計を親で足すと、ページ種別の PV・収益・ページ数に戻る", () => {
  const rows = CASES.map(([pagePath], i) => ({ pagePath, screenPageViews: String(10 + i), publisherAdImpressions: String(i), publisherAdClicks: "1", totalAdRevenue: String(0.37 * i) }));
  const keys = ["screenPageViews", "publisherAdImpressions", "publisherAdClicks", "totalAdRevenue"];
  const byType = aggregateByPageType(rows, { metricKeys: keys });
  const bySurface = aggregateByPageSurface(rows, { metricKeys: keys });
  for (const t of PAGE_TYPES) {
    const kids = PAGE_SURFACES.filter((s) => PAGE_SURFACE_PARENT[s] === t).map((s) => bySurface[s]);
    assert.equal(kids.reduce((n, k) => n + k.pages, 0), byType[t].pages, t);
    for (const k of keys) assert.ok(Math.abs(kids.reduce((n, x) => n + x[k], 0) - byType[t][k]) < 1e-9, `${t} ${k}`);
  }
  const total = (list) => list.reduce((n, r) => n + r.page_views, 0);
  assert.equal(total(buildPageSurfaceRows(rows)), total(buildPageTypeRows(rows)));
});

test("PV の無い掲載面は 0 として残し、1,000 PV あたりは空にする (0 円と区別する)", () => {
  const rows = buildPageSurfaceRows([{ pagePath: "/survey/census", screenPageViews: "200", publisherAdImpressions: "50", publisherAdClicks: "0", totalAdRevenue: "3" }]);
  assert.equal(rows.length, PAGE_SURFACES.length);
  const survey = rows.find((r) => r.surface === "survey");
  assert.deepEqual([survey.page_type, survey.page_views, survey.revenue_per_1000_pv, survey.version], ["other", 200, 15, 1]);
  assert.equal(rows.find((r) => r.surface === "geo-data").revenue_per_1000_pv, "");
});

test("履歴は同じ週を入れ替え、取得していない週は表を出さない", () => {
  const w1 = buildPageSurfaceRows([{ pagePath: "/survey/census", screenPageViews: "1", totalAdRevenue: "1" }]);
  const w1b = buildPageSurfaceRows([{ pagePath: "/survey/census", screenPageViews: "9", totalAdRevenue: "2" }]);
  let history = upsertPageSurfaceHistory(null, "2026-W49", w1);
  history = upsertPageSurfaceHistory(history, "2026-W48", w1);
  history = upsertPageSurfaceHistory(history, "2026-W49", w1b);
  assert.equal(history.length, PAGE_SURFACES.length * 2);
  assert.equal(history[0].week, "2026-W48");
  assert.equal(history.find((r) => r.week === "2026-W49" && r.surface === "survey").page_views, 9);
  assert.deepEqual(markdownPageSurfaceSection(history, "2026-W50"), []);
  assert.ok(markdownPageSurfaceSection(history, "2026-W49").some((l) => l.includes("調査別ページ")));
});

test("直近 N 週の合算は、足りない週を 0 で埋めず、履歴が無ければ表を作らない", () => {
  assert.equal(summarizePageSurfaceWindow([]), null);
  const week = (pv, yen) => buildPageSurfaceRows([{ pagePath: "/survey/census", screenPageViews: String(pv), totalAdRevenue: String(yen) }, { pagePath: "/ranking/a", screenPageViews: "100", totalAdRevenue: "9" }]);
  let history = null;
  for (const [w, pv, yen] of [["2026-W45", 1000, 99], ["2026-W46", 10, 1], ["2026-W47", 20, 2], ["2026-W48", 30, 3], ["2026-W49", 40, 4]]) history = upsertPageSurfaceHistory(history, w, week(pv, yen));
  const sum = summarizePageSurfaceWindow(history, 4);
  assert.deepEqual(sum.weeks, ["2026-W46", "2026-W47", "2026-W48", "2026-W49"]);
  const survey = sum.rows.find((r) => r.surface === "survey");
  assert.deepEqual([survey.page_views, survey.revenue_yen, survey.revenue_per_1000_pv, survey.label], [100, 10, 100, "調査別ページ"]);
  assert.equal(sum.total.revenue_yen, 46);
  assert.equal(sum.rows.find((r) => r.surface === "geo-data").revenue_per_1000_pv, "");
  assert.deepEqual(summarizePageSurfaceWindow(history.filter((r) => r.week === "2026-W49"), 4).weeks, ["2026-W49"]);
});

test("検索実績は掲載面ごとに足し、写しの無い週があれば 0 にせず欠けた週を返す", () => {
  const history = upsertPageSurfaceHistory(
    upsertPageSurfaceHistory(null, "2026-W48", buildPageSurfaceRows([{ pagePath: "/ranking/a", screenPageViews: "10", totalAdRevenue: "1" }])),
    "2026-W49", buildPageSurfaceRows([{ pagePath: "/ranking/a", screenPageViews: "10", totalAdRevenue: "1" }]));
  const sum = summarizePageSurfaceWindow(history, 4);
  const pages = (n) => [
    { page: "https://stats47.jp/municipalities/ranking/x", clicks: String(n), impressions: "100" },
    { page: "https://stats47.jp/municipalities/ranking/x/13", clicks: "1", impressions: "5" },
    { page: "https://stats47.jp/ranking/a?norm=per-capita", clicks: "2", impressions: "9" },
  ];
  const partial = attachSearchToPageSurfaces(sum, { "2026-W49": pages(3) });
  assert.deepEqual(partial.search, { missingWeeks: ["2026-W48"], clicks: "", impressions: "" });
  assert.equal(partial.rows[0].search_clicks, undefined);
  const full = attachSearchToPageSurfaces(sum, { "2026-W48": pages(3), "2026-W49": pages(4) });
  const by = Object.fromEntries(full.rows.map((r) => [r.surface, [r.search_clicks, r.search_impressions]]));
  assert.deepEqual(by["muni-ranking-national"], [7, 200]);
  assert.deepEqual(by["muni-ranking-pref"], [2, 10]);
  assert.deepEqual(by["pref-ranking"], [4, 18]);
  assert.deepEqual(by.survey, [0, 0]);
  assert.deepEqual([full.search.clicks, full.search.impressions], [13, 228]);
});
