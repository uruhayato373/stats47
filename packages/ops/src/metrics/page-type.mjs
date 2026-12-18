/**
 * page-type — GA4 built-in pagePath を決定的に page type へ分類する (pure)。
 *
 * 本ファイルが AdSense / GA4 のpage type決定的分類のコード SSOT。
 * 高カーディナリティな custom dimension (page_type / URL) を GA4 側に新設しない —
 * 分類は常にローカルのこの関数で行う。
 *
 * テスト: __tests__/adsense-diagnostics.test.mjs 内
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";

const PROJECT_ROOT = resolve(fileURLToPath(import.meta.url), "../../../../..");

/**
 * テーマのページ (地域の単位に関係なく 1 つの種類。2026-11-12 オーナー決定) の URL の照合。ルートの台帳
 * (content.routes) で pageType = "theme" のルートの pattern を正規表現にし、[themeSlug] はテーマの名前の一覧に
 * 載っているときだけ当てる (/areas/<県>/cities のような同じ形の別のページをテーマに数えない)。
 * 旧: /themes/<テーマ> だけをテーマに数え、表示の 92% を占める /areas/<県>/<テーマ> を「地域」に、/japan と
 * /municipalities/themes を「その他」に数えていた (GSC 2026-W44)
 */
function loadThemeRouteMatchers() {
  const routes = JSON.parse(readFileSync(join(PROJECT_ROOT, datasetPath("content.routes")), "utf8")).routes;
  const themeSlugs = new Set(
    readdirSync(join(PROJECT_ROOT, datasetDir("themes.catalogs")))
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.slice(0, -".json".length)),
  );
  const routeMatchers = routes
    .filter((r) => r.pageType === "theme")
    .map((r) => {
      const params = [];
      const source = r.pattern.replace(/\[([A-Za-z]+)\]/g, (_, name) => {
        params.push(name);
        return "([^/]+)";
      });
      return { regex: new RegExp(`^${source}/?$`), params, slugs: themeSlugs, pattern: r.pattern };
    });
  // テーマへ 301 した旧 URL (日本全体のテーマ /japan/<テーマ> など。2026-11-12 に全国のテーマへまとめた) もテーマに数える。
  // 転送の前の週の GA4・GSC の記録にはこの URL が残るので、前後の週でテーマの数が切れないようにする。正本は転送表
  const redirects = JSON.parse(readFileSync(join(PROJECT_ROOT, datasetPath("site.theme-redirects")), "utf8")).pathRedirects ?? [];
  const redirectMatchers = redirects.map((row) => ({ regex: new RegExp(row.pattern) }));
  return [...routeMatchers, ...redirectMatchers];
}

let themeRouteMatchers;
function isThemePath(path) {
  themeRouteMatchers ??= loadThemeRouteMatchers();
  return themeRouteMatchers.some(({ regex, params, slugs }) => {
    const m = path.match(regex);
    if (!m) return false;
    if (!params) return true;
    const slug = m[params.indexOf("themeSlug") + 1];
    return slug !== undefined && slugs.has(decodeURIComponent(slug));
  });
}

/**
 * テーマのページの URL から、テーマの名前とルートの形を返す。テーマのページでなければ null。
 * テーマは /themes/<テーマ> のほか /areas/<県>/<テーマ> などでも同じ内容を出すので、テーマごとの実績は
 * この関数で全ルートをまとめて数える (全国版だけを数えると、検索から入る県別のページが抜ける。2026-11-14)。
 * 転送前の旧 URL はテーマの名前を持たないので対象外。
 * @param {string} rawPath URL か path (host・query・末尾の / は無視する)
 * @returns {{ themeSlug: string, route: string } | null}
 */
export function themeOfPath(rawPath) {
  if (typeof rawPath !== "string") return null;
  const path = rawPath.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0].replace(/\/$/, "");
  themeRouteMatchers ??= loadThemeRouteMatchers();
  for (const { regex, params, slugs, pattern } of themeRouteMatchers) {
    if (!params) continue;
    const m = path.match(regex);
    const slug = m ? m[params.indexOf("themeSlug") + 1] : undefined;
    if (slug !== undefined && slugs.has(decodeURIComponent(slug))) return { themeSlug: decodeURIComponent(slug), route: pattern };
  }
  return null;
}

export const PAGE_TYPES = Object.freeze([
  "ranking-detail",
  "blog-detail",
  "area-detail",
  "theme-detail",
  "category",
  "search",
  "home",
  "other",
]);

/** pagePath (path + 任意の query) → page type。決定的・網羅 (最後は other)。 */
export function classifyPageType(pagePath) {
  if (typeof pagePath !== "string" || pagePath.length === 0) return "other";
  const path = pagePath.split("?")[0].split("#")[0];
  if (path === "/" || path === "") return "home";
  if (path === "/search" || path.startsWith("/search/")) return "search";
  if (/^\/ranking\/[^/]+\/?$/.test(path)) return "ranking-detail";
  if (/^\/blog\/[^/]+\/?$/.test(path)) return "blog-detail";
  if (isThemePath(path)) return "theme-detail";
  if (/^\/areas\/[^/]+/.test(path)) return "area-detail";
  if (/^\/category\/[^/]+\/?$/.test(path)) return "category";
  return "other";
}

/**
 * 掲載面 (ページ種別を事業判断できる単位まで細かくした分類。2026-12-18 REGIONAL-AD-YIELD-01)。
 *
 * ページ種別 (PAGE_TYPES) は週次の履歴・収益の重み・是正の候補が読むので変えない。掲載面は必ず 1 つのページ種別に
 * 属し (PAGE_SURFACE_PARENT)、掲載面の合計を親で足すとページ種別の値に戻る。分類を変えたら版を上げる
 * (履歴の行に版を残し、版をまたぐ比較を区別できるようにする)。
 */
export const PAGE_SURFACE_VERSION = 1;

export const PAGE_SURFACE_PARENT = Object.freeze({
  "pref-ranking": "ranking-detail",
  blog: "blog-detail",
  "theme-national": "theme-detail",
  "theme-pref": "theme-detail",
  "theme-muni": "theme-detail",
  "theme-city": "theme-detail",
  "theme-legacy": "theme-detail",
  "area-pref": "area-detail",
  "area-city": "area-detail",
  "area-other": "area-detail",
  "muni-ranking-national": "other",
  "muni-ranking-pref": "other",
  survey: "other",
  "geo-data": "other",
  "geo-analysis": "other",
  category: "category",
  search: "search",
  home: "home",
  "other-rest": "other",
});

export const PAGE_SURFACES = Object.freeze(Object.keys(PAGE_SURFACE_PARENT));

/** テーマのルートの形 → 掲載面。台帳に無い形 (転送前の旧 URL) は、旧 URL 用の掲載面に入れる */
const THEME_ROUTE_SURFACE = Object.freeze({
  "/themes/[themeSlug]": "theme-national",
  "/areas/[areaCode]/[themeSlug]": "theme-pref",
  "/areas/[areaCode]/[themeSlug]/cities": "theme-pref",
  "/municipalities/themes/[themeSlug]": "theme-muni",
  "/areas/[areaCode]/cities/[cityCode]/[themeSlug]": "theme-city",
});

/** 地図のうち、元データの配布・一覧のページ (分析の読み物ではない) */
const GEO_DATA_PATH = /^\/geo\/(?:datasets|data|data-catalog|layers|map)(?:\/|$)/;

/** pagePath → 掲載面。決定的・網羅・排他。親のページ種別は必ず classifyPageType と一致する (テストで固定)。 */
export function classifyPageSurface(pagePath) {
  if (typeof pagePath !== "string") return "other-rest";
  const type = classifyPageType(pagePath);
  if (type === "ranking-detail") return "pref-ranking";
  if (type === "blog-detail") return "blog";
  if (type === "category" || type === "search" || type === "home") return type;
  const path = pagePath.split("?")[0].split("#")[0].replace(/\/$/, "");
  if (type === "theme-detail") return THEME_ROUTE_SURFACE[themeOfPath(path)?.route] ?? "theme-legacy";
  if (type === "area-detail") {
    if (/^\/areas\/[^/]+$/.test(path)) return "area-pref";
    if (/^\/areas\/[^/]+\/cities\/[^/]+$/.test(path)) return "area-city";
    return "area-other";
  }
  if (/^\/municipalities\/ranking\/[^/]+$/.test(path)) return "muni-ranking-national";
  if (/^\/municipalities\/ranking\/[^/]+\/[^/]+$/.test(path)) return "muni-ranking-pref";
  if (/^\/survey\/[^/]+$/.test(path)) return "survey";
  if (GEO_DATA_PATH.test(path)) return "geo-data";
  if (/^\/geo\/[^/]+/.test(path)) return "geo-analysis";
  return "other-rest";
}

/** GA4 pages.csv 行群を掲載面別に集計する (aggregateByPageType と同じ形。全掲載面を必ず出す)。 */
export function aggregateByPageSurface(rows, { pathKey = "pagePath", metricKeys = [] } = {}) {
  const out = {};
  for (const s of PAGE_SURFACES) out[s] = { surface: s, pageType: PAGE_SURFACE_PARENT[s], pages: 0, ...Object.fromEntries(metricKeys.map((k) => [k, 0])) };
  for (const r of rows ?? []) {
    const s = classifyPageSurface(r[pathKey]);
    out[s].pages += 1;
    for (const k of metricKeys) {
      const n = Number(r[k]);
      if (Number.isFinite(n)) out[s][k] += n;
    }
  }
  return out;
}

/** GA4 pages.csv 行群を page type 別に集計する (metricKeys は数値合算)。 */
export function aggregateByPageType(rows, { pathKey = "pagePath", metricKeys = [] } = {}) {
  const out = {};
  for (const t of PAGE_TYPES) out[t] = { pageType: t, pages: 0, ...Object.fromEntries(metricKeys.map((k) => [k, 0])) };
  for (const r of rows ?? []) {
    const t = classifyPageType(r[pathKey]);
    out[t].pages += 1;
    for (const k of metricKeys) {
      const n = Number(r[k]);
      if (Number.isFinite(n)) out[t][k] += n;
    }
  }
  return out;
}
