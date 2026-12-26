/**
 * audit-public-urls — 公開 URL の全件突合 (TRAFFIC-URL-AUDIT-01)。約 1 分。
 *
 * 掲載・転送・公開の判定は書き写さず、公開アプリの sitemap()・middleware()・UrlPolicy と data-configs の集合をそのまま呼ぶ。
 * ページの本文は巡回しない。HTML のリンクは「どの部品がどの集合をリンクにするか」の規則 (outlinksOf) で組み、
 * --live を付けたときだけ種別ごとの代表ページを本番から取り、規則・canonical・robots・構造化データを実物と照合する。
 *
 * 別々の列に持つもの:
 *   掲載の意図 (intent)   … 検索に出す / noindex / 転送 / 廃止 / 作らない地域
 *   実配信 (inLiveSitemap・data) … 配信中のサイトマップにあるか・ページが読む公開データがあるか
 *   登録 (registration)    … GSC の記録 (検索での表示 / 未登録の理由 / 記録なし)。確かめていないものを「未登録」にしない
 *
 * 使い方:
 *   npx tsx --tsconfig apps/web/tsconfig.json -r ./packages/ranking/src/scripts/setup-cli.js \
 *     apps/web/scripts/audit-public-urls.ts [--live] [--write] [--rows <全URLの出力先.jsonl>] [--offline]
 *   --write   data/site/url-audit.json (集計と是正の一覧) を書く。無ければ表示だけ
 *   --offline 配信中のサイトマップと市区町村の値を取りに行かない (取れなかったものは「未検証」に数える)
 * Exit: 是正が 1 件でもあれば 1、検査そのものの失敗は 2。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { NextRequest } from "next/server";

import { PREFECTURE_AREA_CODES, to2DigitPrefCode } from "@stats47/area";
import { AREA_DATABOOK_TEMPLATE, CATEGORY_KEYS, collectTemplateMetricKeys } from "@stats47/data-configs";
import { CONTENT_NAVIGATION, contentTagIds, type ContentLink, type ContentPage } from "@stats47/data-configs/content";
import { hrefFor, SURVEY_HUB_ALIASES, surveyHubSourceIds } from "@stats47/data-configs/content/href";
import { selectContentRecommendations, selectNeighborMunicipalityRankings } from "@stats47/data-configs/content/navigation";
import { CONTENT_ENTITY_LINKS } from "@stats47/data-configs/content/pages";
import { GEO_ANALYSIS_SLUGS, GEO_CONTENT_LIFECYCLE, geoPrefectureHref, GEO_INDEXABLE_ROUTES, GEO_LAYERS, GEO_PREF_CODES, GEO_STAGE_LANDINGS } from "@stats47/data-configs/geo";
import {
  isMunicipalityPrefectureRankingPage,
  KNOWN_MUNICIPALITY_RANKING_KEYS,
  MUNICIPALITY_PREFECTURE_RANKING_KEYS,
  MUNICIPALITY_THEME_PAGE_SLUGS,
  MIN_MUNICIPALITIES_PER_PREFECTURE_RANKING,
  municipalityMetricKeysForPrefectureTheme,
} from "@stats47/data-configs/geo-scope";
import { MUNICIPALITY_THEME_FOR_PREFECTURE_THEME } from "@stats47/data-configs/geo-scope/scope-theme-map";
import { publishedGeoQuestionPaths } from "@stats47/gis/geo-questions";
import { INFRA_NETWORKS } from "@stats47/gis/infra-history";
import { buildMunicipalityPrefectureRanking } from "@stats47/ranking";
import { readActiveKeysForSitemapFromR2, readRankingItemsByCategoryFromR2, readRankingItemFromR2, readRankingItemsBySurveyFromR2, readSurveysFromR2 } from "@stats47/ranking/server";
import { municipalityRankingsForSurvey } from "@stats47/ranking/survey";
import { isOk } from "@stats47/types";

import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { comparePopulation, countNextComparisons, countPeerInbound, followRedirects, groupByWave, judgeUrl, keepsRegion, linkProblem, measureReach, REASONS, summarizeUrls } from "../../../packages/ops/src/audit/public-url-audit-core.mjs";
import { inspectPageHtml, LIVE_REPRESENTATIVES } from "../../../packages/ops/src/audit/public-url-live.mjs";
import { readCatalogPages } from "../../../packages/ops/src/content-types/content-types-io.mjs";
import { parseCsv } from "../../../packages/ops/src/search-growth/lib/sources.mjs";
import { readJson } from "../../../packages/ops/src/shared/node-io.mjs";
import { R2_PUBLIC_BASE_URL, SITE_ORIGIN } from "../../../packages/types/mirror/site-config.cjs";
import sitemap, { generateSitemaps } from "../src/app/sitemap";
import { BLOG_SLUG_REDIRECTS } from "../src/config/blog-redirects";
import { CATEGORY_BLOG_TAG_KEYS } from "../src/config/category-blog-tag-keys";
import { isCityThemeIndexable } from "../src/config/city-theme-index-stage";
import { GONE_BLOG_SLUGS } from "../src/config/gone-blog-slugs";
import { GONE_RANKING_KEYS } from "../src/config/gone-ranking-keys";
import { GONE_TAG_KEYS } from "../src/config/gone-tag-keys";
import { MUNICIPALITY_RANKING_SLUG_REDIRECTS } from "../src/config/municipality-ranking-redirects";
import { SITEMAP_HELD_KINDS, SITEMAP_SEGMENTS } from "../src/config/sitemap-segments";
import { UNPUBLISHED_BLOG_SLUGS } from "../src/config/unpublished-blog-slugs";
import { listPublishableCitiesInPrefecture, PUBLISHABLE_CITIES } from "../src/features/area-profile/constants/publishable-cities";
import { linkedBlogSlugs, selectBlogRelated } from "../src/features/content-navigation/select-blog-related";
import { selectRankingRelated } from "../src/features/content-navigation/select-ranking-related";
import { getSpecialWardCodes } from "../src/features/municipalities/services/special-ward-codes";
import { STOREFRONT_PRODUCTS } from "../src/features/products";
import { selectGridRankings } from "../src/features/ranking/components/RelatedRankingsGrid/select-related-rankings";
import { AREA_THEME_SLUGS } from "../src/features/theme-dashboard/config/area-theme-slugs";
import { MIN_INDEXABLE_TAG_ARTICLES } from "../src/lib/url-policy";
import middleware from "../src/middleware";

import { extractInternalLinks } from "./lib/internal-link-lint.mjs";
import { readCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const argv = process.argv.slice(2);
const has = (name: string) => argv.includes(name);
const value = (name: string) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const OFFLINE = has("--offline");
const R2 = process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_BASE_URL;
// 公開アプリの読み取り関数は、この値が無いと公開データを読まずに空を返す。空を「どこからもリンクが無い」と数えないため、ここで必ず決める
process.env.R2_PUBLIC_FETCH_URL ||= R2;
const UA = "Mozilla/5.0 (compatible; stats47-url-audit/1.0)";
/** 配信元は短い時間に取りすぎると 403 を返す (2026-12-25 に同時 24〜32 本で約 25 件)。一度に取る数を抑え、断られたら長めに待つ */
const CONCURRENCY = 8;
const readRepoJson = (path: string) => readJson(resolve(ROOT, path));

/** 2026-12-24 の調査値 (TRAFFIC-3D-01)。増減の説明に使う */
const BASELINE = { blog: 1011, ranking: 5253, "municipality-ranking": 745, "municipality-pref-ranking": 32787 };

type Row = {
  url: string;
  type: string;
  intent: "index" | "noindex" | "redirect" | "gone" | "absent";
  inSitemap: boolean;
  sitemapHeld: boolean;
  inLiveSitemap: boolean | null;
  data: "ok" | "missing" | "unread" | "none";
  route: { kind: string; hops?: number; final?: string; finalKind?: string; sameRegion?: boolean };
  depth: number | null;
  inbound: number | null;
  inboundTypes: string[];
  registration: string;
  search: { impressions: number; clicks: number } | null;
  next: number | null;
  listed: boolean | null;
  peerInbound: number | null;
  repeated: number;
  verdict?: string;
  reason?: string | null;
  reasons?: string[];
};

async function pool<T, R>(items: readonly T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (cursor < items.length) {
        const i = cursor++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

/** 200 の本文だけを返す。失敗は null (呼び元が「未検証」に数える。0 や空にしない) */
const fetchFailures = new Map<string, string>();
async function fetchText(url: string): Promise<string | null> {
  let last = "";
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(30_000) });
      if (res.status === 200) {
        const text = await res.text();
        fetchFailures.delete(url);
        return text;
      }
      last = `HTTP ${res.status}`;
      if (res.status < 500 && res.status !== 429 && res.status !== 403) break;
    } catch (error) {
      last = String((error as { cause?: unknown }).cause ?? error);
    }
    await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
  }
  fetchFailures.set(url, last);
  return null;
}

/** サイトの絶対 URL → パス (日本語タグは復号して 1 つの表記にそろえる) */
const toPath = (url: string) => decodeURI(url.replace(SITE_ORIGIN, "")) || "/";

/** middleware 1 回分の応答。ページへ通すものは page */
function resolveOnce(path: string): { kind: "page" | "gone" | "redirect"; location?: string } {
  const res = middleware(new NextRequest(`${SITE_ORIGIN}${encodeURI(path)}`)) as Response;
  if (res.headers.get("x-middleware-next")) return { kind: "page" };
  const location = res.headers.get("location");
  if (location) return { kind: "redirect", location: toPath(location) };
  return { kind: "gone" };
}

/** URL → 種別 (data/content/routes.json の pattern。上から順に照合する正本の並び) */
const ROUTES = (readRepoJson(datasetPath("content.routes")).routes as { pattern: string; kind: string }[]).map((r) => ({
  kind: r.kind,
  regex: new RegExp(`^${r.pattern.replace(/\[[^\]]+\]/g, "[^/]+")}$`),
}));
function typeOf(url: string): string {
  const path = url.split("?")[0];
  return ROUTES.find((r) => r.regex.test(path))?.kind ?? "unknown";
}

/** 表の行 (配列の要素) を 1 行ずつに畳んだ JSON。差分を行単位で読むため */
function stringifyReport(report: Record<string, unknown>): string {
  const body = Object.entries(report).map(([key, v]) =>
    Array.isArray(v) && v.length ? `${JSON.stringify(key)}: [\n${v.map((row) => `  ${JSON.stringify(row)}`).join(",\n")}\n ]` : `${JSON.stringify(key)}: ${JSON.stringify(v, null, 1).replace(/\n/g, "\n ")}`,
  );
  return `{\n ${body.join(",\n ")}\n}\n`;
}

async function main() {
  const started = Date.now();

  // ---------------------------------------------------------------- 掲載設定 (サイトマップと、サイトマップに無いページ)
  const inSitemap = new Map<string, string>();
  for (const { id } of await generateSitemaps()) {
    for (const entry of await sitemap({ id })) inSitemap.set(toPath(entry.url), SITEMAP_SEGMENTS[id]);
  }
  const catalog = readCatalogPages(ROOT) as { kind: string; key: string; href: string; published: boolean; rankingKeys?: string[] }[];

  // ページごとの robots の指定。サイトマップに無いものだけを書く (あるものは「検索に出す」が掲載の意図)
  const noindex = new Set<string>([
    "/search", "/geo/map", "/themes/local-finance/cities",
    ...CATEGORY_KEYS.map((categoryKey) => hrefFor("category-compare", { categoryKey })),
    ...GEO_ANALYSIS_SLUGS.flatMap((slug) => GEO_PREF_CODES.map((prefCode) => hrefFor("geo-data", { analysisSlug: slug, prefCode }))),
    ...STOREFRONT_PRODUCTS.filter((p) => existsSync(resolve(ROOT, `apps/web/src/app/products/preview/${p.slug}`))).map((p) => `/products/preview/${p.slug}`),
  ]);
  const cityThemes = [...AREA_THEME_SLUGS].filter((slug) => Object.hasOwn(MUNICIPALITY_THEME_FOR_PREFECTURE_THEME, slug));
  for (const { prefectureCode: areaCode, code: cityCode } of PUBLISHABLE_CITIES) {
    for (const themeSlug of cityThemes) {
      if (!isCityThemeIndexable(cityCode, themeSlug)) noindex.add(hrefFor("city-theme", { areaCode, cityCode, themeSlug }));
    }
  }
  const index = new Set<string>(inSitemap.keys());
  const redirectedPages: string[] = [];
  // robots の指定が無い (= 検索に出る) が、サイトマップの生成には入っていないことがあるページ
  index.add("/blog/tags");
  for (const areaCode of PREFECTURE_AREA_CODES) {
    for (const themeSlug of cityThemes) index.add(hrefFor("area-theme-cities", { areaCode, themeSlug }));
  }
  for (const page of catalog) {
    if (!page.published || page.kind === "city") continue;
    const path = toPath(SITE_ORIGIN + page.href);
    // 記事の少ないタグは、ページ側が noindex にする
    if (index.has(path) || noindex.has(path)) continue;
    // 一覧の台帳には残っていても、middleware が別のページへ送るもの (統合した調査・分析) は旧 URL として数える
    if (resolveOnce(path).kind !== "page") redirectedPages.push(path);
    else if (page.kind === "tag") noindex.add(path);
    else index.add(path);
  }

  // ---------------------------------------------------------------- 実配信 (配信中のサイトマップ・公開データ)
  const liveSitemap = new Map<string, Set<string> | null>();
  if (!OFFLINE) {
    await pool([...SITEMAP_SEGMENTS.keys()], 4, async (id) => {
      const xml = await fetchText(`${SITE_ORIGIN}/sitemap/${id}.xml`);
      liveSitemap.set(SITEMAP_SEGMENTS[id], xml ? new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => toPath(m[1]))) : null);
    });
  }
  const liveAll = new Set([...liveSitemap.values()].flatMap((s) => (s ? [...s] : [])));

  const activeResult = await readActiveKeysForSitemapFromR2();
  const activeRankings = isOk(activeResult) && activeResult.data.length ? new Set(activeResult.data.map((r) => r.rankingKey)) : null;

  if (!OFFLINE && !activeRankings) throw new Error("ランキングの一覧を読めない (リンクの有無を判定できないので止める)");

  type MunicipalityData = { year: string; total: number; prefCounts: Map<string, number>; cities: Set<string> } | null;
  const municipalityData = new Map<string, MunicipalityData>();
  const wards = getSpecialWardCodes();
  if (!OFFLINE) {
    await pool([...KNOWN_MUNICIPALITY_RANKING_KEYS], CONCURRENCY, async (key) => {
      const text = await fetchText(`${R2}/app/municipalities/ranking/${key}/values.json`);
      if (!text) return municipalityData.set(key, null);
      const snapshot = JSON.parse(text);
      const prefCounts = new Map<string, number>();
      for (const code of PREFECTURE_AREA_CODES) prefCounts.set(code, buildMunicipalityPrefectureRanking(snapshot.values, code, wards)?.rows.length ?? 0);
      return municipalityData.set(key, { year: String(snapshot.yearCode), total: snapshot.values.length, prefCounts, cities: new Set(snapshot.values.map((v: { areaCode: string }) => v.areaCode)) });
    });
  }

  const blogSnapshot = JSON.parse((await fetchText(`${R2}/app/blog/all.json`)) ?? "null");
  if (!blogSnapshot) throw new Error("ブログの索引 (app/blog/all.json) を読めない");
  const articles = (blogSnapshot.articles as { slug: string; title: string; published: boolean; publishedAt: string; tags: { tagKey: string }[]; surveyIds?: string[]; rankingRefs?: { rankingKey: string }[] }[])
    .filter((a) => a.published)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || a.slug.localeCompare(b.slug));
  const bodies = new Map<string, string | null>();
  const readBody = async (a: { slug: string }) => bodies.set(a.slug, await fetchText(`${R2}/app/blog/${a.slug}/article.md`));
  await pool(articles, CONCURRENCY, readBody);

  const dataOf = (url: string, type: string): Row["data"] => {
    const [, , , key, prefCode] = url.split("/");
    if (type === "ranking") return activeRankings === null ? "unread" : activeRankings.has(url.split("/")[2]) ? "ok" : "missing";
    if (type === "blog") return bodies.get(url.split("/")[2]) ? "ok" : "unread";
    if (type === "municipality-ranking" || type === "municipality-pref-ranking") {
      const data = municipalityData.get(key);
      if (!data) return "unread";
      if (type === "municipality-ranking") return data.total > 0 ? "ok" : "missing";
      return (data.prefCounts.get(prefCode) ?? 0) >= MIN_MUNICIPALITIES_PER_PREFECTURE_RANKING ? "ok" : "missing";
    }
    if (type === "city-theme" && index.has(url)) {
      if (municipalityData.size === 0) return "unread";
      const [, , , , cityCode, themeSlug] = url.split("/");
      return municipalityMetricKeysForPrefectureTheme(themeSlug).some((k) => municipalityData.get(k)?.cities.has(cityCode)) ? "ok" : "missing";
    }
    return "none";
  };

  // ---------------------------------------------------------------- 登録 (GSC の記録。表示があれば登録済みの証拠、無ければ記録の有無だけ)
  const gscDir = datasetDir("gsc.snapshots");
  const snapshots = readdirSync(resolve(ROOT, gscDir)).filter((w) => existsSync(resolve(ROOT, gscDir, w, "pages.csv"))).sort();
  const gscWeek = snapshots.at(-1)!;
  const search = new Map<string, { impressions: number; clicks: number }>();
  for (const row of parseCsv(readCsvParts(resolve(ROOT, gscDir, gscWeek, "pages.csv"))).rows) {
    search.set(toPath(row.page.split(/[?#]/)[0]), { impressions: Number(row.impressions), clicks: Number(row.clicks) });
  }
  const gscWindow = readRepoJson(`${gscDir}/${gscWeek}/summary.json`).rolling28d;
  const queue = readRepoJson(datasetPath("gsc.coverage-queue"));
  const notIndexed = new Map<string, string>(queue.queue.map((q: { url: string; gsc_category: string }) => [toPath(q.url), q.gsc_category]));
  const registrationOf = (url: string) =>
    search.has(url) ? "検索で表示あり" : notIndexed.has(url) ? `未登録 (${notIndexed.get(url)})` : "記録なし";

  // ---------------------------------------------------------------- HTML のリンク
  const categoryItems = new Map<string, { rankingKey: string; title: string; groupKey?: string | null }[]>();
  await pool([...CATEGORY_KEYS], 6, async (key) => {
    const r = await readRankingItemsByCategoryFromR2(key);
    if (!isOk(r)) throw r.error;
    categoryItems.set(key, r.data);
  });
  const surveyIds = [...index].filter((u) => typeOf(u) === "survey").map((u) => u.split("/")[2]);
  const surveyItems = new Map<string, string[]>();
  await pool([...new Set(surveyIds.flatMap((id) => surveyHubSourceIds(id)))], 12, async (id) => {
    const r = await readRankingItemsBySurveyFromR2(id);
    if (!isOk(r) && !OFFLINE) throw r.error;
    surveyItems.set(id, isOk(r) ? r.data.map((i) => i.rankingKey) : []);
  });
  const surveysRead = await readSurveysFromR2();
  const surveyHubs = isOk(surveysRead) ? surveysRead.data.map((s) => s.id).filter((id) => !SURVEY_HUB_ALIASES[id]) : surveyIds;

  const tagArticles = new Map<string, string[]>();
  for (const a of articles) for (const t of a.tags) tagArticles.set(t.tagKey, [...(tagArticles.get(t.tagKey) ?? []), a.slug]);
  const indexableTags = [...tagArticles].filter(([, slugs]) => slugs.length >= MIN_INDEXABLE_TAG_ARTICLES).map(([key]) => key);
  const BLOG_PAGE_SIZE = Number(readFileSync(resolve(ROOT, "apps/web/src/app/blog/page.tsx"), "utf8").match(/const PAGE_SIZE = (\d+)/)![1]);
  const blogPages = Array.from({ length: Math.ceil(articles.length / BLOG_PAGE_SIZE) }, (_, i) => (i === 0 ? "/blog" : `/blog?page=${i + 1}`));

  const themePages = catalog.filter((p) => p.kind === "theme" && p.published);
  const themeKeys = new Map(themePages.map((p) => [p.key, p.rankingKeys ?? []]));
  const municipalityPages = catalog.filter((p) => p.kind === "municipality-ranking" || p.kind === "municipality-theme");
  const neighbors = new Map<string, string[]>();
  for (const key of KNOWN_MUNICIPALITY_RANKING_KEYS) {
    neighbors.set(key, selectNeighborMunicipalityRankings(municipalityPages as never, { rankingKey: key, limit: 6 }).map((p) => p.key));
  }
  const databookKeys = collectTemplateMetricKeys(AREA_DATABOOK_TEMPLATE);
  const rankingCategory = new Map<string, string>();
  for (const [category, items] of categoryItems) for (const i of items) if (!rankingCategory.has(i.rankingKey)) rankingCategory.set(i.rankingKey, category);
  // 分野の一覧にまだ載っていないランキングも、ページは自分の分野の一覧から関連を出す
  const unlistedCategory = new Map<string, string>();
  const unlisted = [...index].filter((u) => typeOf(u) === "ranking").map((u) => u.split("/")[2]).filter((key) => !rankingCategory.has(key));
  await pool(unlisted, CONCURRENCY, async (key) => {
    const item = await readRankingItemFromR2(key, "prefecture");
    if (isOk(item) && item.data?.categoryKey) unlistedCategory.set(key, item.data.categoryKey);
  });

  // 関連記事 (ランキング 3 本・記事 5 本)。選び方は公開アプリと同じ関数
  const articlePages = articles.map((a) => ({
    id: `blog:${a.slug}`, kind: "blog", key: a.slug, title: a.title, href: hrefFor("blog", { slug: a.slug }), published: true,
    rankingKeys: (a.rankingRefs ?? []).map((r) => r.rankingKey), tagIds: contentTagIds(a.tags.map((t) => t.tagKey)),
  })) as unknown as ContentPage[];
  const articlePageById = new Map(articlePages.map((p) => [p.id, p]));
  const rankingPageById = new Map(catalog.filter((p) => p.kind === "ranking").map((p) => [`ranking:${p.key}`, p as unknown as ContentPage]));
  const contentLinks = [...CONTENT_ENTITY_LINKS, ...CONTENT_NAVIGATION.links] as ContentLink[];
  const relatedArticles = (rankingKey: string): string[] => {
    const sourceId = `ranking:${rankingKey}`;
    const rankingPage = rankingPageById.get(sourceId);
    const candidates = selectContentRecommendations(rankingPage ? [rankingPage, ...articlePages] : articlePages, contentLinks, {
      sourceId, kinds: ["blog"], limit: Number.POSITIVE_INFINITY,
    } as never);
    const editorialIds = new Set(CONTENT_NAVIGATION.links.filter((l) => l.from === sourceId).map((l) => l.to));
    return selectRankingRelated({ rankingKey, rankingTitle: rankingPage?.title, editorialIds, candidates, limit: 3 }).map((item) => item.href);
  };

  const articleBySlug = new Map(articles.map((a) => [a.slug, a]));
  const linkedOf = (slug: string) => linkedBlogSlugs(bodies.get(slug) ?? "", slug);
  const related = new Map<string, string[]>();
  const blogRelated = (slug: string): string[] => {
    let hit = related.get(slug);
    if (!hit) {
      const own = articlePageById.get(`blog:${slug}`)!;
      const linkedSlugs = linkedOf(slug);
      const candidates = selectContentRecommendations(articlePages, contentLinks, {
        sourceId: own.id, kinds: ["blog"], rankingKeys: own.rankingKeys, tagIds: own.tagIds, limit: 5 + linkedSlugs.length,
      } as never);
      hit = selectBlogRelated({ slug, candidates, linkedSlugs, articles, surveyIds: articleBySlug.get(slug)!.surveyIds ?? [], hrefOf: (target) => hrefFor("blog", { slug: target }), limit: 5 }).map((item) => item.href);
      related.set(slug, hit);
    }
    return hit;
  };
  // 記事の「この記事のデータを確かめる」(app/blog/[slug]/page.tsx と同じ呼び方)
  const catalogPages = catalog as unknown as ContentPage[];
  const dataNavigation = (slug: string): string[] =>
    selectContentRecommendations([...catalogPages, ...articlePages], contentLinks, {
      sourceId: `blog:${slug}`, kinds: ["ranking", "municipality-ranking", "geo", "theme"], rankingKeys: articlePageById.get(`blog:${slug}`)!.rankingKeys, limit: 3,
    } as never).map((item: { href: string }) => toPath(SITE_ORIGIN + item.href));
  const bodyLinks = (slug: string): string[] => extractInternalLinks(bodies.get(slug) ?? "").map((l: { href: string }) => toPath(SITE_ORIGIN + l.href));
  /** 本文が既にリンクしている記事を、関連記事がもう一度出している数 */
  const repeatedNextLinks = (url: string): number => {
    const [, kind, slug] = url.split("/");
    if (kind !== "blog" || !articleBySlug.has(slug)) return 0;
    const inBody = new Set(bodyLinks(slug).map((u) => u.split(/[?#]/)[0]));
    return blogRelated(slug).filter((u) => inBody.has(u)).length;
  };

  // 全ページの共通の枠 (ヘッダー・左の一覧・フッター)。/about の HTML と一致することを --live で確かめる
  const GLOBAL = [
    "/", "/ranking", "/themes", "/areas", "/geo", "/blog", "/japan", "/municipalities", "/survey", "/search", "/about", "/products", "/terms", "/privacy",
    hrefFor("category-compare", { categoryKey: "population" }), "/geo/ic-population",
    ...CATEGORY_KEYS.map((categoryKey) => hrefFor("category", { categoryKey })),
    ...[...themeKeys.keys()].map((themeSlug) => hrefFor("theme", { themeSlug })),
  ];
  const area = (areaCode: string) => hrefFor("area", { areaCode });
  const ranking = (rankingKey: string) => hrefFor("ranking", { rankingKey }).split("?")[0];
  const muni = (rankingKey: string) => hrefFor("municipality-ranking", { rankingKey });
  // 県内ランキングは 3 万ページが互いに約 50 本ずつリンクするので、組み立てた URL を使い回す
  const muniPrefUrls = new Map<string, string>();
  const muniPref = (rankingKey: string, prefCode: string) => {
    const id = `${rankingKey}/${prefCode}`;
    let url = muniPrefUrls.get(id);
    if (!url) muniPrefUrls.set(id, (url = hrefFor("municipality-pref-ranking", { rankingKey, prefCode })));
    return url;
  };
  const prefSiblings = new Map([...KNOWN_MUNICIPALITY_RANKING_KEYS].map((k) => [k, PREFECTURE_AREA_CODES.filter((p) => isMunicipalityPrefectureRankingPage(k, p)).map((p) => muniPref(k, p))]));
  const muniIn = (rankingKey: string, prefCode: string) => (isMunicipalityPrefectureRankingPage(rankingKey, prefCode) ? muniPref(rankingKey, prefCode) : muni(rankingKey));
  const citiesIn = (areaCode: string) => listPublishableCitiesInPrefecture(areaCode).map((c) => hrefFor("city", { areaCode, cityCode: c.code }));
  const blog = (slug: string) => hrefFor("blog", { slug });
  const tag = (tagKey: string) => hrefFor("tag", { tagKey });
  // テーマの指標のうち、図だけに使うもの (年齢階級別の人口など) はランキングのページが無く、リンクも描かれない
  const themeRankings = (themeSlug: string) => (themeKeys.get(themeSlug) ?? []).map(ranking).filter((u) => index.has(u));
  const areaThemes = (areaCode: string) => [...AREA_THEME_SLUGS].map((themeSlug) => hrefFor("area-theme", { areaCode, themeSlug }));
  // 県を指定して分析を開くリンク。県別の着地がある組はそこ、無い組は分析のページ (?pref= は同じページなので外す)
  const geoAnalysis = (slug: string, areaCode: string) => geoPrefectureHref(slug, to2DigitPrefCode(areaCode)).split("?")[0];
  /** 県ページの「空間分析」に出る分析 (features/geo-analysis の GEO_CROSS_ANALYSIS_SLUGS と同じ 3 つ。県別の着地はこの 3 つにだけある) */
  const areaGeoSlugs = [...new Set(GEO_STAGE_LANDINGS.map((path) => path.split("/")[2]))];
  const infraScopes = new Map(INFRA_NETWORKS.map((n) => [n.key as string, [...index].filter((u) => u.startsWith(`/geo/history/${n.key}/`))]));
  const datasets = [...index].filter((u) => u.startsWith("/geo/datasets/"));

  /** そのページの HTML に出る内部リンク (開くまで描かれない地域のメニューは入れない)。値や閲覧数で変わる枠 (人気の記事など) は数えないので、入口の数は少なめに出る */
  function outlinksOf(url: string): string[] {
    const [path] = url.split("?");
    const s = path.split("/").filter(Boolean);
    const type = typeOf(path);
    switch (type) {
      case "page":
        if (path === "/" || path === "/areas") return PREFECTURE_AREA_CODES.map(area);
        if (path === "/blog") {
          const n = Math.max(0, blogPages.indexOf(url));
          return [...blogPages, ...articles.slice(n * BLOG_PAGE_SIZE, (n + 1) * BLOG_PAGE_SIZE).map((a) => blog(a.slug)), "/blog/tags"];
        }
        if (path === "/blog/tags") return [...tagArticles.keys()].map(tag);
        if (path === "/municipalities") return MUNICIPALITY_THEME_PAGE_SLUGS.map((themeSlug) => hrefFor("municipality-theme", { themeSlug }));
        if (path === "/survey") return surveyHubs.map((surveyKey) => hrefFor("survey", { surveyKey }));
        if (path === "/products") return STOREFRONT_PRODUCTS.map((p) => hrefFor("product", { slug: p.slug }));
        if (path === "/geo") return [...GEO_INDEXABLE_ROUTES.filter((r) => !GEO_STAGE_LANDINGS.includes(r)), ...publishedGeoQuestionPaths()];
        if (path === "/geo/layers") return [...datasets, ...GEO_LAYERS.map((l) => `/geo/layers/${l.slug}`)];
        if (path === "/geo/history") return INFRA_NETWORKS.map((n) => `/geo/history/${n.key}`);
        if (path === "/geo/ic-population") return ["/geo/history", "/geo/history/expressway", "/geo/map"];
        if (path === "/geo/compare") return areaGeoSlugs.map((slug) => geoAnalysis(slug, "28000"));
        return [];
      case "geo-history":
        return ["/geo/history", `/geo/history/${s[2]}`, ...(s[3] ? [] : infraScopes.get(s[2]) ?? [])];
      case "geo":
        // 分析のページの「47都道府県の全データ」の県名
        return s.length === 2 ? (areaGeoSlugs.includes(s[1]) ? PREFECTURE_AREA_CODES.map((code) => geoAnalysis(s[1], code)) : []) : [`/geo/${s[1]}`];
      case "category":
        return [...(categoryItems.get(s[1]) ?? []).map((i) => ranking(i.rankingKey)), ...PREFECTURE_AREA_CODES.map(area), ...(CATEGORY_BLOG_TAG_KEYS[s[1]] ? [tag(CATEGORY_BLOG_TAG_KEYS[s[1]]!)] : [])];
      case "survey":
        return [...surveyHubSourceIds(s[1]).flatMap((id) => surveyItems.get(id) ?? []).map(ranking), ...municipalityRankingsForSurvey(s[1]).map((r) => muni(r.rankingKey))];
      case "theme":
        return [...themeRankings(s[1]), ...(AREA_THEME_SLUGS.has(s[1]) ? PREFECTURE_AREA_CODES.map((areaCode) => hrefFor("area-theme", { areaCode, themeSlug: s[1] })) : [])];
      case "area":
        return [...areaThemes(s[1]), ...areaGeoSlugs.map((slug) => geoAnalysis(slug, s[1])), ...citiesIn(s[1]), ...databookKeys.map(ranking), ...[...MUNICIPALITY_PREFECTURE_RANKING_KEYS].filter((k) => isMunicipalityPrefectureRankingPage(k, s[1])).map((k) => muniPref(k, s[1]))];
      case "area-theme":
        return [area(s[1]), ...themeRankings(s[2]), ...areaThemes(s[1]), ...PREFECTURE_AREA_CODES.map((areaCode) => hrefFor("area-theme", { areaCode, themeSlug: s[2] })),
          ...GEO_CONTENT_LIFECYCLE.filter((c) => areaGeoSlugs.includes(c.analysisSlug) && c.themeKeys.includes(s[2])).map((c) => geoAnalysis(c.analysisSlug, s[1])),
          ...(cityThemes.includes(s[2]) ? [hrefFor("area-theme-cities", { areaCode: s[1], themeSlug: s[2] })] : [])];
      case "area-theme-cities":
        return municipalityMetricKeysForPrefectureTheme(s[2]).map((k) => muniIn(k, s[1]));
      case "city":
        return [area(s[1]), ...citiesIn(s[1]), ...cityThemes.filter((slug) => isCityThemeIndexable(s[3], slug)).map((themeSlug) => hrefFor("city-theme", { areaCode: s[1], cityCode: s[3], themeSlug }))];
      case "city-theme":
        return [hrefFor("city", { areaCode: s[1], cityCode: s[3] }), ...municipalityMetricKeysForPrefectureTheme(s[4]).filter((k) => municipalityData.get(k)?.cities.has(s[3])).map((k) => muniIn(k, s[1]))];
      case "municipality-theme":
        return municipalityMetricKeysForPrefectureTheme(s[2]).map(muni);
      case "municipality-ranking":
        return [...prefSiblings.get(s[2])!, ...neighbors.get(s[2])!.map(muni)];
      case "municipality-pref-ranking":
        return [muni(s[2]), ...prefSiblings.get(s[2])!, ...neighbors.get(s[2])!.filter((k) => isMunicipalityPrefectureRankingPage(k, s[3])).map((k) => muniPref(k, s[3]))];
      case "ranking": {
        const category = rankingCategory.get(s[1]) ?? unlistedCategory.get(s[1]);
        const items = category ? (categoryItems.get(category) ?? []) : [];
        return [...selectGridRankings(items, s[1], 9).map((i) => ranking(i.rankingKey)), ...relatedArticles(s[1]), ...PREFECTURE_AREA_CODES.map(area), ...(KNOWN_MUNICIPALITY_RANKING_KEYS.has(s[1]) ? [muni(s[1])] : [])];
      }
      case "blog": {
        const article = articles.find((a) => a.slug === s[1]);
        return [...bodyLinks(s[1]), ...(article?.tags ?? []).slice(0, 5).map((t) => tag(t.tagKey)), ...(article ? [...blogRelated(s[1]), ...dataNavigation(s[1])] : [])];
      }
      case "tag":
        return [...(tagArticles.get(s[1]) ?? []).slice(0, 50).map(blog), ...indexableTags.map(tag)];
      default:
        return [];
    }
  }

  const passThrough = blogPages.slice(1);
  const pages = [...index, ...noindex];
  const globalSet = new Set(GLOBAL);
  const published = new Set(pages);
  const mark = (label: string) => has("--timing") && console.error(`${label}: ${((Date.now() - started) / 1000).toFixed(1)} 秒`);
  mark("取得まで");
  const unknownLinks: [string, string][] = [];
  const types = new Map<string, string>();
  const cachedTypeOf = (u: string) => types.get(u) ?? (types.set(u, typeOf(u)), types.get(u)!);
  const { depth, inbound, next } = measureReach([...pages, ...passThrough], (url) => [...GLOBAL, ...outlinksOf(url)], {
    typeOf: cachedTypeOf,
    onUnknown: (from: string, to: string) => unknownLinks.push([from, to]),
  });

  mark("到達距離まで");
  const peerInbound = countPeerInbound(next, cachedTypeOf, "ranking");
  // ---------------------------------------------------------------- 判定
  const rows: Row[] = [];
  const add = (url: string, type: string, intent: Row["intent"], route: Row["route"]) => {
    const segment = inSitemap.get(url);
    const live = !segment ? (OFFLINE ? null : liveAll.has(url)) : liveSitemap.get(segment) == null ? null : liveAll.has(url);
    const link = inbound.get(url);
    const row: Row = {
      url, type, intent, route,
      inSitemap: segment !== undefined,
      sitemapHeld: type in SITEMAP_HELD_KINDS,
      inLiveSitemap: live,
      data: intent === "index" ? dataOf(url, type) : "none",
      depth: depth.get(url) ?? null,
      inbound: link ? link.count : null,
      inboundTypes: link ? [...link.types].sort() : [],
      registration: registrationOf(url),
      search: search.get(url) ?? null,
      next: next.has(url) ? countNextComparisons(url, outlinksOf(url).filter((u) => published.has(u)), cachedTypeOf) : null,
      listed: type === "ranking" && intent === "index" ? rankingCategory.has(url.split("/")[2]) : null,
      peerInbound: type === "ranking" && next.has(url) ? (peerInbound.get(url) ?? 0) : null,
      repeated: intent === "index" ? repeatedNextLinks(url) : 0,
    };
    rows.push(Object.assign(row, judgeUrl(row as never)));
  };
  for (const url of index) add(url, typeOf(url), "index", followRedirects(url, resolveOnce));
  for (const url of noindex) add(url, typeOf(url), "noindex", followRedirects(url, resolveOnce));

  // 旧 URL (台帳) と、作らない地域の組。転送・410 は middleware が実際に返すものを見る
  const seen = new Set(pages);
  const addLegacy = (url: string, type: string) => {
    if (seen.has(url)) return;
    seen.add(url);
    const route = followRedirects(url, resolveOnce) as Row["route"];
    if (route.kind === "redirect") route.sameRegion = keepsRegion(url, route.final!);
    // 410 の台帳にあっても転送が優先される URL がある (middleware の順)。意図は応答でなく台帳の種類で決める
    add(url, type, route.kind === "redirect" ? "redirect" : "gone", route);
  };
  for (const path of redirectedPages) addLegacy(path, "旧 その他のページ");
  for (const row of readRepoJson(datasetPath("site.ranking-redirects")).redirects) addLegacy(`/ranking/${row.from}`, "旧 都道府県ランキング");
  for (const key of GONE_RANKING_KEYS) addLegacy(`/ranking/${key}`, "旧 都道府県ランキング");
  for (const slug of [...Object.keys(BLOG_SLUG_REDIRECTS), ...GONE_BLOG_SLUGS, ...UNPUBLISHED_BLOG_SLUGS]) addLegacy(`/blog/${slug}`, "旧 記事");
  for (const key of GONE_TAG_KEYS) addLegacy(`/tag/${key}`, "旧 タグ");
  for (const from of Object.keys(MUNICIPALITY_RANKING_SLUG_REDIRECTS)) {
    addLegacy(`/municipalities/ranking/${from}`, "旧 市区町村ランキング");
    addLegacy(`/municipalities/ranking/${from}/23000`, "旧 市区町村ランキング");
  }
  for (const row of readRepoJson(datasetPath("site.theme-redirects")).areaCategoryRedirects ?? []) {
    const category = row.categoryKey;
    if (!AREA_THEME_SLUGS.has(category)) addLegacy(`/areas/23000/${category}`, "旧 県×分野");
  }
  for (const key of KNOWN_MUNICIPALITY_RANKING_KEYS) {
    // 県の絞り込みの旧クエリは、同じ県のページか全国版へ 1 回で着地すること
    const query = `/municipalities/ranking/${key}?pref=23000`;
    const route = followRedirects(query, resolveOnce) as Row["route"];
    route.sameRegion = !isMunicipalityPrefectureRankingPage(key, "23000") || keepsRegion(query, route.final ?? "");
    add(query, "旧 県の絞り込み (?pref=)", "redirect", route);
    for (const prefCode of PREFECTURE_AREA_CODES) {
      if (!isMunicipalityPrefectureRankingPage(key, prefCode)) add(muniPref(key, prefCode), "作らない県の組", "absent", followRedirects(muniPref(key, prefCode), resolveOnce));
    }
  }
  const unknown = rows.filter((r) => r.type === "unknown");
  if (unknown.length) throw new Error(`ルートの台帳に無い URL: ${unknown.slice(0, 5).map((r) => r.url).join(", ")}`);

  mark("判定まで");
  // ---------------------------------------------------------------- リンク切れ (公開ページが、転送・410 の URL を指している)
  const linkIssues = new Map<string, { target: string; result: string; final: string; owner: "A" | "B"; from: string[] }>();
  const checkLink = (from: string, target: string, owner: "A" | "B") => {
    if (published.has(target)) return;
    const route = followRedirects(target, resolveOnce) as Row["route"];
    const result = linkProblem(target, { published, route, type: typeOf(target) });
    if (!result) return;
    const hit = linkIssues.get(`${owner}${target}`) ?? { target, owner, from: [], final: route.final ?? target, result };
    if (!hit.from.includes(from)) hit.from.push(from);
    linkIssues.set(`${owner}${target}`, hit);
  };
  for (const [from, target] of unknownLinks) checkLink(from, target, cachedTypeOf(from) === "blog" ? "A" : "B");

  // ---------------------------------------------------------------- 県内ランキングの公開時期別・有効な地域と年
  const ledger = readRepoJson(datasetPath("municipalities.prefecture-ranking"));
  const waveByKey = new Map<string, string>(ledger.waves.flatMap((w: { id: string; keys: string[] }) => w.keys.map((k) => [k, w.id])));
  const prefRows = rows.filter((r) => r.type === "municipality-pref-ranking");
  const waves = groupByWave(prefRows, (r: Row) => waveByKey.get(r.url.split("/")[3])).map((g: { wave: string }) => {
    const w = ledger.waves.find((x: { id: string }) => x.id === g.wave);
    // 公開が検索の集計の窓より後なら、表示 0 は「出なかった」ではなく「まだ測っていない」
    return { ...g, metrics: w.keys.length, releasedAt: w.releasedAt, measured: w.releasedAt <= gscWindow.periodEnd };
  });
  const availability = [...KNOWN_MUNICIPALITY_RANKING_KEYS].sort().map((key) => {
    const d = municipalityData.get(key);
    const missing = PREFECTURE_AREA_CODES.filter((p) => !isMunicipalityPrefectureRankingPage(key, p)).map(to2DigitPrefCode);
    return { key, wave: waveByKey.get(key) ?? null, latestYear: d?.year ?? null, municipalities: d?.total ?? null, prefectures: 47 - missing.length, missingPrefectures: missing.join(" ") };
  });

  // ---------------------------------------------------------------- 未登録の URL を、いまの掲載の意図と応答で分け直す
  const rowByUrl = new Map(rows.map((r) => [r.url, r]));
  const INTENT_LABEL = { index: "検索に出すページ", noindex: "noindex のページ", redirect: "転送", gone: "410", absent: "410" } as const;
  const unregistered: Record<string, Record<string, number>> = {};
  for (const [url, category] of notIndexed) {
    const row = rowByUrl.get(url) ?? rowByUrl.get(url.split("?")[0]);
    const route = followRedirects(url, resolveOnce);
    const now = row ? INTENT_LABEL[row.intent] : route.kind === "page" ? (url.startsWith("/api/") ? "ダウンロード口 (ページではない)" : typeOf(url) === "unknown" ? "ルートに無い (404)" : "一覧に無いページ (応答は未確認)") : INTENT_LABEL[route.kind as "gone" | "redirect"];
    const t = (unregistered[category] ??= {});
    t[now] = (t[now] ?? 0) + 1;
  }

  // ---------------------------------------------------------------- 検索結果に出る題の重複
  const titles = new Map<string, string[]>();
  const addTitle = (title: string | null | undefined, url: string) => title && titles.set(title, [...(titles.get(title) ?? []), url]);
  for (const items of categoryItems.values()) for (const i of items as { seoTitle?: string; rankingKey: string }[]) addTitle(i.seoTitle, ranking(i.rankingKey));
  for (const a of articles) addTitle(a.title, blog(a.slug));
  const duplicateTitles = [...titles].map(([title, urls]) => ({ title, urls: [...new Set(urls)].filter((u) => index.has(u)) })).filter((d) => d.urls.length > 1);

  mark("リンクまで");
  // ---------------------------------------------------------------- 1 つの一覧にしかないページ
  const singleSource: Record<string, number> = {};
  for (const r of rows) {
    if (r.intent !== "index" || globalSet.has(r.url) || r.inbound === null || r.inbound === 0) continue;
    if (r.inbound === 1) singleSource[r.type] = (singleSource[r.type] ?? 0) + 1;
  }
  const depthByType: Record<string, Record<string, number>> = {};
  for (const r of rows.filter((x) => x.intent === "index")) {
    const t = (depthByType[r.type] ??= {});
    const d = r.depth === null ? "到達しない" : String(r.depth);
    t[d] = (t[d] ?? 0) + 1;
  }

  // ---------------------------------------------------------------- 代表ページの実物との照合
  let live: Awaited<ReturnType<typeof checkLive>> | null = null;
  async function checkLive() {
    const slug = articles[0].slug;
    return pool(LIVE_REPRESENTATIVES.map((p: string) => p.replace("{latest-article}", slug)), 3, async (path: string) => {
      const html = await fetchText(`${SITE_ORIGIN}${encodeURI(path)}`);
      if (!html) return { path, type: typeOf(path), status: "未取得" as const };
      const page = inspectPageHtml(html, SITE_ORIGIN);
      const model = new Set([...GLOBAL, ...outlinksOf(path)].filter((u) => published.has(u) && u !== path));
      const actual = new Set(page.links.map((l: string) => toPath(SITE_ORIGIN + l)));
      // 表示の切り替え (?norm=) が付いたリンクも、同じページへのリンクとして数える
      const actualPaths = new Set([...actual].map((u) => u.split("?")[0]));
      const missing = [...model].filter((u) => !actual.has(u) && !actualPaths.has(u));
      const intent = index.has(path) ? "index" : noindex.has(path) ? "noindex" : "passthrough";
      const problems = [
        ...((page.canonical === null || toPath(page.canonical) !== path) ? [`canonical が ${page.canonical ?? "無い"}`] : []),
        ...(intent !== "passthrough" && page.noindex !== (intent === "noindex") ? [`robots が掲載の意図 (${intent}) と違う`] : []),
        ...page.structuredDataProblems,
        ...(page.notFound ? ["200 だが中身は「見つかりません」"] : []),
      ];
      return { path, type: typeOf(path), status: "取得" as const, links: actual.size, model: model.size, missing: missing.length, missingSample: missing.slice(0, 5), structuredData: page.structuredDataTypes, problems };
    });
  }
  if (has("--live") && !OFFLINE) live = await checkLive();

  // ---------------------------------------------------------------- 出力
  const summary = summarizeUrls(rows);
  const indexCounts = Object.fromEntries(Object.entries(summary.byType).filter(([, t]) => (t as { index: number }).index > 0).map(([k, t]) => [k, (t as { index: number }).index]));
  const fixes: Record<string, { label: string; owner: string; count: number; byType: Record<string, number>; urls: string[] }> = {};
  for (const r of rows.filter((x) => x.verdict !== "ok")) {
    for (const reason of r.reasons!) {
      const f = (fixes[reason] ??= { label: REASONS[reason as keyof typeof REASONS].label, owner: REASONS[reason as keyof typeof REASONS].owner, count: 0, byType: {}, urls: [] });
      f.count++;
      f.byType[r.type] = (f.byType[r.type] ?? 0) + 1;
      f.urls.push(r.url);
    }
  }
  // 意図して載せていない種別。是正には数えないが、件数と理由を残して見落としと区別する
  const held = Object.entries(SITEMAP_HELD_KINDS).map(([type, reason]) => ({ type, count: rows.filter((r) => r.type === type && r.intent === "index" && !r.inSitemap).length, reason }));
  const liveExtra = [...liveAll].filter((u) => !inSitemap.has(u));
  const issues = [...linkIssues.values()].sort((a, b) => b.from.length - a.from.length || a.target.localeCompare(b.target));
  // 種別ごとの処置。リンク切れ・転送経由は、そのリンクを出しているページの種別で数える
  const linkCounts = new Map<string, { broken: number; redirected: number }>();
  for (const issue of issues) {
    for (const from of issue.from) {
      const t = linkCounts.get(cachedTypeOf(from)) ?? { broken: 0, redirected: 0 };
      t[issue.result === "転送" ? "redirected" : "broken"]++;
      linkCounts.set(cachedTypeOf(from), t);
    }
  }
  const linkTable = Object.fromEntries(Object.entries(summary.byType).map(([type, value]) => {
    const t = value as { total: number; orphan: number; repeated: number; next: { has: number; none: number; notCompared: number } };
    return [type, { total: t.total, orphan: t.orphan, ...(linkCounts.get(type) ?? { broken: 0, redirected: 0 }), repeated: t.repeated, nextHas: t.next.has, nextNone: t.next.none, notCompared: t.next.notCompared }];
  }));
  // 指標ごとの表は 1 行に 1 指標で書き、差分で読めるようにする
  const report = {
    generatedAt: new Date().toISOString(),
    command: "npx tsx --tsconfig apps/web/tsconfig.json -r ./packages/ranking/src/scripts/setup-cli.js apps/web/scripts/audit-public-urls.ts --live --write",
    scope: { offline: OFFLINE, liveRepresentatives: live?.length ?? 0, gscWeek, gscWindow: { start: gscWindow.periodStart, end: gscWindow.periodEnd, country: "全世界" }, registrationObservedAt: queue.source_observed_at },
    totals: summary.totals,
    byType: summary.byType,
    reasons: summary.reasons,
    baseline: { source: "2026-12-24 の調査値", rows: comparePopulation(BASELINE, indexCounts), blogPublishedAfter: articles.filter((a) => a.publishedAt >= "2026-12-25").map((a) => a.slug) },
    sitemap: { configured: inSitemap.size, held, live: OFFLINE ? null : liveAll.size, liveExtra: liveExtra.length, liveExtraSample: liveExtra.slice(0, 10), unreadSegments: [...liveSitemap].filter(([, s]) => s === null).map(([k]) => k) },
    fixes: Object.fromEntries(Object.entries(fixes).map(([k, f]) => [k, { ...f, urls: f.urls.length > 300 ? f.urls.filter((_, i) => i % Math.ceil(f.urls.length / 50) === 0) : f.urls, urlsAreSample: f.urls.length > 300 }])),
    links: { broken: issues.filter((i) => i.result !== "転送"), redirected: issues.filter((i) => i.result === "転送") },
    unregistered,
    duplicateTitles,
    linkTable,
    reach: { depthByType, singleSource, singleSourceArticles: rows.filter((r) => r.type === "blog" && r.inbound === 1).map((r) => r.url) },
    prefectureRankingWaves: waves,
    availability,
    live,
  };

  console.log("種別ごとのリンク:");
  console.table(linkTable);
  console.log(`対象 ${summary.totals.total} URL = 正常 ${summary.totals.ok} + 是正 ${summary.totals.fix} + 未検証 ${summary.totals.unverified} (${((Date.now() - started) / 1000).toFixed(0)} 秒)`);
  const columns = ["total", "ok", "fix", "unverified", "index", "noindex", "sitemap", "maxDepth", "unreachable"];
  console.table(summary.byType, columns);
  console.log("基準との差:", JSON.stringify(report.baseline.rows));
  console.log("サイトマップ:", JSON.stringify(report.sitemap));
  for (const [reason, f] of Object.entries(fixes)) console.log(`- [担当${f.owner}] ${f.label} (${reason}): ${f.count} 件 ${JSON.stringify(f.byType)}`);
  console.log(`リンク: 切れ ${report.links.broken.length} 件・転送を経由 ${report.links.redirected.length} 件`);
  console.log("未登録の再分類:", JSON.stringify(unregistered));
  console.log("題の重複:", duplicateTitles.length, "組");
  console.log("クリック数:", JSON.stringify(depthByType));
  console.log("入口が 1 ページだけ:", JSON.stringify(singleSource));
  console.log("県内ランキングの公開時期別:", JSON.stringify(waves));
  for (const [url, reason] of fetchFailures) console.log(`取得できず: ${url} (${reason})`);
  if (live) for (const r of live) console.log(JSON.stringify(r));

  if (value("--rows")) {
    const out = resolve(value("--rows")!);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
    console.log(`全 URL: ${out}`);
  }
  if (has("--write")) {
    const out = resolve(ROOT, datasetDir("site.link-audit"), "url-audit.json");
    writeFileSync(out, stringifyReport(report));
    console.log(`記録: ${out}`);
  }
  if (summary.totals.fix > 0 || report.links.broken.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
