/**
 * Phase 9 P2-C (2026-04-26): sitemap index 化
 *
 * Next.js 15 の `generateSitemaps()` API を使い 1 つの sitemap.xml を 8 segment に分割。
 * - 出力 URL: /sitemap.xml (index) + /sitemap/0.xml, /sitemap/1.xml, ...
 * - 各 segment ごとに ISR キャッシュが独立し、巨大な ranking 取得が他に波及しない
 * - GSC で各 segment を個別に submit すれば「どこが詰まっているか」が見える
 *
 * SEGMENTS の順序を変えると URL（数字 id）が変わるため、追加時は末尾に追記すること。
 */

import { PREFECTURE_AREA_CODES } from '@stats47/area';
import { readCategoriesFromR2 } from '@stats47/category/server';
import { CATEGORY_KEYS } from '@stats47/data-configs';
import { hrefFor, SURVEY_HUB_ALIASES } from "@stats47/data-configs/content/href";
import { GEO_INDEXABLE_ROUTES } from '@stats47/data-configs/geo';
import {
  KNOWN_MUNICIPALITY_RANKING_KEYS,
  MUNICIPALITY_THEME_PAGE_SLUGS,
  MUNICIPALITY_PREFECTURE_RANKING_KEYS,
  isMunicipalityPrefectureRankingPage,
} from '@stats47/data-configs/geo-scope';
import { publishedGeoQuestionPaths } from '@stats47/gis/geo-questions';
import { GIS_DATASETS, getKsjLicensePolicy } from '@stats47/gis/mlit-ksj/catalog';
import { KNOWN_RANKING_KEYS } from '@stats47/ranking/config';
import {
  readActiveKeysForSitemapFromR2,
  readSurveysFromR2,
} from '@stats47/ranking/server';
import { isOk } from '@stats47/types';

import { PUBLISHABLE_CITIES } from '@/features/area-profile/constants/publishable-cities';
import {
  listLatestArticles,
  listAllTagsWithCount,
} from '@/features/blog/server';
import { infraHistoryIndexablePaths } from '@/features/infra-history';
import { STOREFRONT_PRODUCTS } from '@/features/products';
import { ALL_THEMES } from '@/features/theme-dashboard/config/all-themes';
import { AREA_THEME_SLUGS } from '@/features/theme-dashboard/config/area-theme-slugs';
import { themeHref } from '@/features/theme-dashboard/config/theme-urls';

import { MIN_INDEXABLE_TAG_ARTICLES, UrlPolicy } from '@/lib/url-policy';

import { AREA_CHILD_PAGES } from '@/config/area-child-pages';
import { BLOG_SLUG_REDIRECTS } from '@/config/blog-redirects';
import { isCityThemeIndexable } from '@/config/city-theme-index-stage';
import { FINANCE_GUIDE_PATH } from '@/config/local-finance-guide';
import { SITE_ORIGIN } from '@/config/site';
import {
  SITEMAP_BLOG_ENTRIES,
  SITEMAP_SURVEY_IDS,
  SITEMAP_TAG_ENTRIES,
} from '@/config/sitemap-blog-entries';
import { SITEMAP_RANKING_LASTMOD } from '@/config/sitemap-ranking-lastmod';
import {
  SITEMAP_SEGMENTS,
  type SitemapSegment,
} from '@/config/sitemap-segments';

import type { MetadataRoute } from 'next';

// ISR 24h: Googlebot が sitemap を取得するたびの D1 全テーブルスキャンを防ぐ
export const revalidate = 86400;

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || SITE_ORIGIN;

/** Type A テーマ（都道府県単位で集計できるもの）— ports/railway/roads は除外 */
const TYPE_A_THEME_SLUGS = [...AREA_THEME_SLUGS];

// インフラの変遷 (/geo/history) は 2026-11-11 まで掲載が漏れていた (GSC で 100 件超が「未送信で登録済み」)
const GEO_PAGES: MetadataRoute.Sitemap = [...GEO_INDEXABLE_ROUTES,...infraHistoryIndexablePaths(),...publishedGeoQuestionPaths(),...GIS_DATASETS.filter(dataset=>getKsjLicensePolicy(dataset.license).sourcePublication==='public-r2-eligible').map(dataset=>`/geo/datasets/${dataset.dataId}`)].map((path) => ({
  url: BASE_URL + path,
  changeFrequency: 'monthly' as const,
  priority: 0.5,
}));

// ----------------------------------------------------------------------------
// Sitemap Index 定義
// ----------------------------------------------------------------------------

// ★定義は `@/config/sitemap-segments` が単一ソース。index (`app/sitemap-index.xml/route.ts`。公開 URL は /sitemap.xml)
// も同じものを読む。以前は index 側が件数をハードコードしており、cities / japan が
// 2 か月以上 index から漏れていた (2026-08-20 実測)。
const SEGMENTS = SITEMAP_SEGMENTS;

type Segment = SitemapSegment;

export async function generateSitemaps(): Promise<{ id: number }[]> {
  return SEGMENTS.map((_, id) => ({ id }));
}

// ----------------------------------------------------------------------------
// Segment 別生成ロジック
// ----------------------------------------------------------------------------

const STATIC_PAGES: MetadataRoute.Sitemap = [
  { url: BASE_URL, changeFrequency: 'daily', priority: 1.0 },
  // /ranking 索引ハブ（2026-06-15 再設置。全カテゴリ＝全ランキングのブラウズ入口）
  { url: `${BASE_URL}/ranking`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${BASE_URL}/areas`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${BASE_URL}/themes`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${BASE_URL}${FINANCE_GUIDE_PATH}`, changeFrequency: 'monthly', priority: 0.6 },
  // タグの一覧 (robots は index)。2026-12-25 まで載せ忘れていた
  { url: `${BASE_URL}/blog/tags`, changeFrequency: 'weekly', priority: 0.4 },
  ...GEO_PAGES,
  // /gis-cross/* (廃止 2026-05-29) → /themes に統合。各ページは middleware で 301 転送:
  //  migration-flow → /themes/population-dynamics, depopulation-medical → /themes/healthcare,
  //  sunshine-map → /themes/climate, hub → /themes。テーマ URL は THEME_PAGES に含まれる。
  // /search は robots: noindex のため sitemap に含めない (2026-06 削除)。
  { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
  { url: `${BASE_URL}/products`, changeFrequency: 'weekly', priority: 0.6 },
  ...STOREFRONT_PRODUCTS.map((product) => ({
    url: `${BASE_URL}${hrefFor('product', { slug: product.slug })}`,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  })),
  { url: `${BASE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  { url: `${BASE_URL}/terms`, changeFrequency: 'yearly', priority: 0.2 },
];

const THEME_PAGES: MetadataRoute.Sitemap = ALL_THEMES.map((theme) => ({
  url: `${BASE_URL}${themeHref(theme.themeKey)}`,
  changeFrequency: 'weekly',
  priority: 0.8,
}));

/**
 * `/japan/*` (GEO-SCOPE-SEPARATION-01 WP4/WP5)。JAPAN_CATALOGS は git TS constant
 * (R2 非依存) なので、ranking/blog/categories/surveys/tags のような build 時 R2 不達
 * フォールバックは不要 — THEME_PAGES と同じく常に完全に埋まる。
 * priority は `/survey` (0.6/0.5) と同水準 (pilot段階の新規面のため /themes より低め)。
 */
const JAPAN_PAGES: MetadataRoute.Sitemap = [
  // 日本全体のテーマ (/japan/<テーマ>) は 2026-11-12 に全国のテーマへ 301 した。地域のハブ (全国) だけを載せる
  { url: `${BASE_URL}/japan`, changeFrequency: 'weekly', priority: 0.6 },
];

const MUNICIPALITY_PAGES: MetadataRoute.Sitemap = [
  {
    url: `${BASE_URL}/municipalities`,
    changeFrequency: 'weekly',
    priority: 0.6,
  },
  // 「全国の市区町村を比べる」ページ (slug は都道府県のテーマ名。2026-10-31 IA-REGION-THEME-01)
  ...MUNICIPALITY_THEME_PAGE_SLUGS.map((slug) => ({
    url: `${BASE_URL}${hrefFor("municipality-theme", { themeSlug: slug })}`,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  })),
  ...[...KNOWN_MUNICIPALITY_RANKING_KEYS].map((key) => ({
    url: `${BASE_URL}${hrefFor("municipality-ranking", { rankingKey: key })}`,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  })),
  // 県名×市区町村ランキング (MUNI-PREF-RANKING-ROUTE-01)。県内の値が下限に満たない県は出さない
  ...[...MUNICIPALITY_PREFECTURE_RANKING_KEYS]
    .filter((key) => KNOWN_MUNICIPALITY_RANKING_KEYS.has(key))
    .flatMap((key) =>
      PREFECTURE_AREA_CODES.filter((prefCode) => isMunicipalityPrefectureRankingPage(key, prefCode)).map((prefCode) => ({
        url: `${BASE_URL}${hrefFor('municipality-pref-ranking', { rankingKey: key, prefCode })}`,
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      }))
    ),
];

const AREA_PAGES: MetadataRoute.Sitemap = [
  ...PREFECTURE_AREA_CODES.map((code) => ({
    url: `${BASE_URL}${hrefFor('area', { areaCode: code })}`,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  })),
  // 県のページから分けた子ページ (全国1位・特産品と食・データブック)
  ...PREFECTURE_AREA_CODES.flatMap((code) =>
    AREA_CHILD_PAGES.map((page) => ({
      url: `${BASE_URL}${hrefFor(page.route, { areaCode: code })}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  ),
  // /areas/[code]/[themeSlug] — Type A テーマ（都道府県単位）× 47 県
  ...PREFECTURE_AREA_CODES.flatMap((code) =>
    TYPE_A_THEME_SLUGS.map((slug) => ({
      url: `${BASE_URL}${hrefFor('area-theme', { areaCode: code, themeSlug: slug })}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  ),
];

/**
 * ranking ページの lastmod の下限 (D-redesign deploy・2026-05-23 に全 ranking 詳細の本文構造が変わった日)。
 * 大幅な UI / 構造変更があったらこの定数を更新する。
 */
const SITEMAP_BASELINE = new Date('2026-05-25T00:00:00.000Z');

/**
 * ranking の lastmod = max(SITEMAP_BASELINE, values.json が最後に変わった日)。
 * 出所は SITEMAP_RANKING_LASTMOD (R2 values.json の Last-Modified。差分 push は中身が同じ object を
 * 送り直さないので、変更日を表す。生成は .claude/scripts/gsc/build-sitemap-ranking-keys.cjs)。
 * 出所が 1 つなのは、all.json の updatedAt は一括再出力で 1 日に 1,700 件が同じ日付になり実更新と
 * ずれるため。日付が取れていないキーは lastmod を出さない (根拠の無い日付を作らない)。
 */
function rankingLastModified(rankingKey: string): Date | undefined {
  const day = SITEMAP_RANKING_LASTMOD.get(rankingKey);
  if (!day) return undefined;
  const changed = new Date(`${day}T00:00:00.000Z`);
  return changed > SITEMAP_BASELINE ? changed : SITEMAP_BASELINE;
}

function rankingEntry(rankingKey: string): MetadataRoute.Sitemap[number] {
  const lastModified = rankingLastModified(rankingKey);
  return {
    url: `${BASE_URL}${hrefFor("ranking", { rankingKey }, { followRedirect: false })}`,
    ...(lastModified ? { lastModified } : {}),
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  };
}

/** 同じ条件で重複排除した上で、既知キーから作る退避用の一覧 */
function rankingPagesFromGit(): MetadataRoute.Sitemap {
  return [...KNOWN_RANKING_KEYS]
    .filter((rankingKey) => UrlPolicy.ranking.shouldIncludeInSitemap(rankingKey))
    .map(rankingEntry);
}

async function getRankingPages(): Promise<MetadataRoute.Sitemap> {
  // reader は実行時に all.json が 404 だと ok([])、取得失敗だと err を返す。
  // revalidate=86400 でその空が 24 時間残るため、空・失敗・reject は git 定数へ退避する (blog と同じ方針)。
  const result = await readActiveKeysForSitemapFromR2().catch(() => null);
  if (!result || !isOk(result) || result.data.length === 0) {
    return rankingPagesFromGit();
  }

  // ranking_items は (ranking_key, area_type) 複合主キーのため重複排除必須
  const seen = new Set<string>();
  const live = result.data
    .filter((row) => UrlPolicy.ranking.shouldIncludeInSitemap(row.rankingKey))
    .filter((row) => {
      if (seen.has(row.rankingKey)) return false;
      seen.add(row.rankingKey);
      return true;
    })
    .map((row) => rankingEntry(row.rankingKey));
  return live.length > 0 ? live : rankingPagesFromGit();
}

/**
 * ★ビルド時フォールバックが要る理由 (2026-08-06):
 * sitemap は generateSitemaps() を持つためビルド時に prerender される。ビルド環境には R2 到達手段が
 * 無く、blog / categories / surveys / tags の reader は「成功した空」(`ok([])`) を返すので、
 * 空の sitemap がそのまま焼かれていた (実測: blog 422 記事が 1 件も提出されていなかった)。
 * ranking だけが KNOWN_RANKING_KEYS という git 定数を返していたため唯一埋まっていた。
 * ここでは R2 が取れれば R2 を、空なら git 定数を使う (runtime は鮮度、build は網羅を優先)。
 * git 定数の鮮度は `generate-sitemap-blog-entries.ts --check` が守る。
 */
async function getBlogPages(): Promise<MetadataRoute.Sitemap> {
  const rows = await listLatestArticles(10000).catch(() => []);

  const live = rows
    .filter((row) => row.publishedAt && isSitemapBlogSlug(row.slug))
    .map((row) => ({
      slug: row.slug,
      // 書き直した記事は書き直した日 (ページの JSON-LD dateModified と同じ値) を出す (2026-12-12)
      lastModified: (row.updatedAt ?? row.publishedAt) as string,
    }));
  return blogSitemapEntries(live.length > 0 ? live : SITEMAP_BLOG_ENTRIES);
}

const REDIRECTED_BLOG_SLUGS: ReadonlySet<string> = new Set(Object.keys(BLOG_SLUG_REDIRECTS));

/**
 * sitemap に載せるブログ slug か (301 の転送元と 410 を除く)。
 * R2 で公開済みでも、このビルドの公開一覧に無い記事は次のデプロイまで middleware が 410 を返すので載せない。
 * 通常経路・R2 が空のときの git 定数・例外時のフォールバックの 3 経路で同じ条件を使う
 * (2026-10-26 まで例外時だけ 301 元を除いていなかった)。
 */
function isSitemapBlogSlug(slug: string): boolean {
  return (
    UrlPolicy.blog.isKnownPublished(slug) &&
    !UrlPolicy.blog.isUnpublished(slug) &&
    !REDIRECTED_BLOG_SLUGS.has(slug) &&
    !UrlPolicy.blog.isGone(slug)
  );
}

function blogSitemapEntries(
  entries: readonly { slug: string; lastModified?: string | null }[],
): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/blog`, changeFrequency: 'daily', priority: 0.8 },
    ...entries
      .filter((e) => isSitemapBlogSlug(e.slug))
      .map((e) => ({
        url: `${BASE_URL}${hrefFor('blog', { slug: e.slug })}`,
        lastModified: e.lastModified ? new Date(e.lastModified) : undefined,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
  ];
}

async function getCategoryPages(): Promise<MetadataRoute.Sitemap> {
  const result = await readCategoriesFromR2();
  // ビルド時は R2 が空になるため git TS の 17 軸へフォールバックする (上の docstring 参照)
  const keys =
    isOk(result) && result.data.length > 0
      ? result.data.map((c) => c.categoryKey)
      : [...CATEGORY_KEYS];
  return keys.map((categoryKey) => ({
    url: `${BASE_URL}${hrefFor('category', { categoryKey })}`,
    changeFrequency: 'weekly',
    priority: 0.5,
  }));
}

async function getSurveyPages(): Promise<MetadataRoute.Sitemap> {
  const result = await readSurveysFromR2();
  // ビルド時は R2 が空になるため生成済み定数へフォールバックする (上の docstring 参照)。
  // git の surveys.json (master) は使わない — 配信されていない id が混ざり本番 404 になるため
  // (実測 2026-08-06: master 75 件のうち livestock-statistics / population-projection が 404)。
  const ids =
    isOk(result) && result.data.length > 0
      ? result.data.map((s) => s.id)
      : [...SITEMAP_SURVEY_IDS];
  return [
    { url: `${BASE_URL}/survey`, changeFrequency: 'weekly', priority: 0.6 },
    ...ids.filter((id) => !SURVEY_HUB_ALIASES[id]).map((id) => ({
      url: `${BASE_URL}${hrefFor('survey', { surveyKey: id })}`,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ];
}

function getCityPages(): MetadataRoute.Sitemap {
  // 市区町村の対象集合 (データブックを持つ市区町村) を提出する。UrlPolicy.city.isIndexable と同じ集合。
  //
  // 2026-10-21 までは手書きの 364 市 (PHASE_1_SSG_CITIES) だけを出していた。残りのページは中身が薄く、
  // 提出すると「クロール済み - インデックス未登録」が大量に出たため (city indexed 率 ≈0.6%)。
  // いまはどの市区町村も人口・財政・産業など約 170 指標のデータブックを持つので、全件を提出する。
  //
  // 旧 population/economy URL は全主要チャートが空のまま 200 を返し、GSC の
  // soft 404 / crawled-not-indexed を生んだため提出しない。middleware が profile へ301する。
  // ページの正確な更新日時はこのgit定数から決定できないため、虚偽の lastmod は出さない。
  const cityPages = PUBLISHABLE_CITIES.map(({ prefectureCode, code }) => ({
    url: `${BASE_URL}${hrefFor('city', { areaCode: prefectureCode, cityCode: code })}`,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));
  // 市区町村×テーマは、人口の多い市から段階的に出す。範囲はページの robots と同じ判定を使う
  const cityThemePages = PUBLISHABLE_CITIES.flatMap(({ prefectureCode, code }) =>
    [...AREA_THEME_SLUGS].filter((themeSlug) => isCityThemeIndexable(code, themeSlug)).map((themeSlug) => ({
      url: `${BASE_URL}${hrefFor('city-theme', { areaCode: prefectureCode, cityCode: code, themeSlug })}`,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    }))
  );
  return [...cityPages, ...cityThemePages];
}

/**
 * tag の URL は **必ず percent-encode する**。tagKey は日本語なので、生のまま出すと
 * sitemap の loc (`/tag/家計調査`) とページの canonical (`/tag/%E5%AE%B6%E8%A8%88%E8%AA%BF%E6%9F%BB`)
 * が食い違う。middleware も `encodeURIComponent(jaKey)` で揃えている。
 */
function tagUrl(tagKey: string): string {
  return `${BASE_URL}${hrefFor('tag', { tagKey: encodeURIComponent(tagKey) })}`;
}

/** ビルド時 (R2 不達) 用の tag フォールバック。git 定数から組む (上の docstring 参照)。 */
function tagPagesFromGit(): MetadataRoute.Sitemap {
  return SITEMAP_TAG_ENTRIES.map((t) => ({
    url: tagUrl(t.tagKey),
    lastModified: t.lastModified ? new Date(t.lastModified) : undefined,
    changeFrequency: 'weekly' as const,
    priority: 0.4,
  }));
}

async function getTagPages(): Promise<MetadataRoute.Sitemap> {
  let tagMeta: Awaited<ReturnType<typeof listAllTagsWithCount>>;
  try {
    tagMeta = await listAllTagsWithCount();
  } catch (error) {
    // eslint-disable-next-line no-console -- sitemap.ts は logger 未設定、ビルド失敗の真因観測のため console を使用
    console.error('[sitemap/getTagPages] listAllTagsWithCount failed', {
      error,
    });
    return tagPagesFromGit();
  }
  // このビルドの known 集合に無いタグは次のデプロイまで middleware が 410 を返すので載せない (blog と同じ)
  const eligible = tagMeta.filter(
    (t) => t.count >= MIN_INDEXABLE_TAG_ARTICLES && UrlPolicy.tag.isKnown(t.tagKey) && !UrlPolicy.tag.isGone(t.tagKey),
  );
  if (eligible.length === 0) {
    // eslint-disable-next-line no-console -- sitemap.ts は logger 未設定、空 0 検出のため console を使用
    console.warn('[sitemap/getTagPages] no eligible tags', {
      minimumArticleCount: MIN_INDEXABLE_TAG_ARTICLES,
      totalTags: tagMeta.length,
    });
    return tagPagesFromGit();
  }

  let articlesAll: Awaited<ReturnType<typeof listLatestArticles>>;
  try {
    articlesAll = await listLatestArticles(10000);
  } catch (error) {
    // eslint-disable-next-line no-console -- sitemap.ts は logger 未設定、ビルド失敗の真因観測のため console を使用
    console.error('[sitemap/getTagPages] listLatestArticles failed', { error });
    return tagPagesFromGit();
  }
  // 各 tag の最新 publishedAt を slug→tags リレーション無しで安価に解決するため、
  // 全 article から tagKey 別の max(publishedAt) を組み立てる。
  // 全 article 取得は snapshot in-memory cache 経由なので追加 fetch は発生しない。
  const { readTagsForArticlesFromR2 } =
    await import('@/features/blog/repositories/blog-snapshot-reader');
  const slugTagMap = await readTagsForArticlesFromR2(
    articlesAll.map((a) => a.slug)
  );
  const latestByTag = new Map<string, string>();
  for (const article of articlesAll) {
    if (!article.published || !article.publishedAt) continue;
    const tags = slugTagMap.get(article.slug) ?? [];
    for (const t of tags) {
      const prev = latestByTag.get(t.tagKey);
      if (!prev || article.publishedAt > prev) {
        latestByTag.set(t.tagKey, article.publishedAt);
      }
    }
  }

  return eligible.map((row) => ({
    url: tagUrl(row.tagKey),
    lastModified: latestByTag.get(row.tagKey)
      ? new Date(latestByTag.get(row.tagKey) as string)
      : undefined,
    changeFrequency: 'weekly' as const,
    priority: 0.4,
  }));
}

// ----------------------------------------------------------------------------
// Dispatcher
// ----------------------------------------------------------------------------

export default async function sitemap({
  id,
}: {
  // Next.js 16 は generateSitemaps() の id を Promise<string> で渡す。テストは数値で直接呼ぶ。
  id: Promise<string> | number;
}): Promise<MetadataRoute.Sitemap> {
  const segment: Segment | undefined = SEGMENTS[Number(await id)];
  if (!segment) {
    return [];
  }

  try {
    switch (segment) {
      case 'static':
        return STATIC_PAGES;
      case 'themes':
        return THEME_PAGES;
      case 'areas':
        return AREA_PAGES;
      case 'ranking':
        return await getRankingPages();
      case 'blog':
        return await getBlogPages();
      case 'categories':
        return await getCategoryPages();
      case 'surveys':
        return await getSurveyPages();
      case 'tags':
        return await getTagPages();
      case 'cities':
        return getCityPages();
      case 'japan':
        return JAPAN_PAGES;
      case 'municipalities':
        return MUNICIPALITY_PAGES;
    }
  } catch (error) {
    // 例外時も「空の sitemap」を焼かない。getter 内のフォールバックは
    // 「R2 が空を返した」場合しか効かないため、throw された場合はここで git 定数へ落とす
    // (空を返すと 2026-08-06 に見つけた欠陥 — 公開 422 記事が 1 件も提出されない — が別経路で再発する)。
    // eslint-disable-next-line no-console -- sitemap.ts は logger 未設定、真因観測のため console を使用
    console.error(
      '[sitemap] segment generation failed, falling back to git constants',
      {
        segment,
        error,
      }
    );
    switch (segment) {
      case 'static':
        return STATIC_PAGES;
      case 'themes':
        return THEME_PAGES;
      case 'areas':
        return AREA_PAGES;
      case 'cities':
        return getCityPages();
      case 'blog':
        return blogSitemapEntries(SITEMAP_BLOG_ENTRIES);
      case 'categories':
        return [...CATEGORY_KEYS].map((categoryKey) => ({
          url: `${BASE_URL}${hrefFor('category', { categoryKey })}`,
          changeFrequency: 'weekly' as const,
          priority: 0.5,
        }));
      case 'surveys':
        return [
          {
            url: `${BASE_URL}/survey`,
            changeFrequency: 'weekly',
            priority: 0.6,
          },
          ...SITEMAP_SURVEY_IDS.filter((id2) => !SURVEY_HUB_ALIASES[id2]).map((id2) => ({
            url: `${BASE_URL}${hrefFor('survey', { surveyKey: id2 })}`,
            changeFrequency: 'monthly' as const,
            priority: 0.5,
          })),
        ];
      case 'tags':
        return tagPagesFromGit();
      case 'ranking':
        return rankingPagesFromGit();
      // japan は R2 非依存の git constant のため catch 自体に到達しないが、
      // switch を Segment union に対して網羅させるためのフォールバックとして残す。
      case 'japan':
        return JAPAN_PAGES;
      case 'municipalities':
        return MUNICIPALITY_PAGES;
    }
  }
}
