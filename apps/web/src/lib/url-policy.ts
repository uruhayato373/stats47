/**
 * UrlPolicy — URL の取り扱い方針の Single Source of Truth (Phase 9, 2026-04-26)
 *
 * middleware / sitemap.ts / page.tsx の **すべて** が本ファイルを参照する。
 * 個別の `KNOWN_*_KEYS` / `GONE_*_KEYS` / `INDEXABLE_*` を直接 import せず、
 * UrlPolicy 経由でアクセスすることで「ある URL の判定が複数箇所で乖離する」事故を防ぐ。
 *
 * 過去事故（2026-04-26 批判レビュー）:
 * - middleware は INDEXABLE_AREA_CATEGORIES = [population, economy] 両方を indexable 扱い
 * - sitemap は population のみに絞り込み
 * - → /areas/{prefCode}/economy が orphan page（存在するが sitemap で発見できない）
 *
 * ルール:
 * - 削除シグナルは 410（gone() で統一）
 * - 旧 URL → 新 URL の 301 はリダイレクト先が known の場合のみ
 *   リダイレクト先が unknown なら直接 410（301→410 チェーン回避）
 */

import { lookupArea, PREFECTURE_AREA_CODE_RE } from '@stats47/area';
import { CATEGORY_KEYS, type CategoryKey } from '@stats47/data-configs/categories';
import {
  KNOWN_MUNICIPALITY_RANKING_KEYS,
  isMunicipalityPrefectureRankingPage,
  isMunicipalityThemePageSlug,
} from '@stats47/data-configs/geo-scope/edge-keys';

import { isPublishableCity } from '@/features/area-profile/constants/publishable-cities';

import { GONE_BLOG_SLUGS } from '@/config/gone-blog-slugs';
import { GONE_RANKING_KEYS } from '@/config/gone-ranking-keys';
import { GONE_TAG_KEYS } from '@/config/gone-tag-keys';
import { INDEXABLE_RANKING_KEYS } from '@/config/indexable-ranking-keys';
import { KNOWN_JAPAN_SLUGS } from '@/config/known-japan-slugs';
import { KNOWN_RANKING_KEYS } from '@/config/known-ranking-keys';
import { KNOWN_TAG_KEYS } from '@/config/known-tag-keys';
import { KNOWN_THEME_SLUGS } from '@/config/known-theme-slugs';
import { LEGACY_CATEGORY_KEYS_SET } from '@/config/legacy-category-keys';
import { SITEMAP_BLOG_ENTRIES } from '@/config/sitemap-blog-entries';
import { SITEMAP_RANKING_KEYS } from '@/config/sitemap-ranking-keys';
import { UNPUBLISHED_BLOG_SLUGS } from '@/config/unpublished-blog-slugs';

/** tag page と sitemap が共有する thin-content 閾値。 */
export const MIN_INDEXABLE_TAG_ARTICLES = 5;

/**
 * エリア×カテゴリ (都道府県レベル) で **インデックス対象から外す** カテゴリと理由。
 * 外すときはここに理由付きで書く (url-policy.test.ts が理由の存在と CATEGORY_KEYS 実在を検査する)。
 */
export const NON_INDEXABLE_AREA_CATEGORIES: Readonly<Partial<Record<CategoryKey, string>>> = {};

/**
 * インデックス対象のエリア×カテゴリ（都道府県レベル）。
 * middleware（200 で返す）と sitemap（出力する）で完全一致させる。
 * 17 軸 (`CATEGORY_KEYS`) から `NON_INDEXABLE_AREA_CATEGORIES` を除いて導出する (手写しの一覧を持たない)。
 *
 * 2026-06-02 全17カテゴリに拡張:
 *   page_components が全カテゴリ設定済み（各9〜21コンポーネント）のため
 *   thin content 懸念なし。47×17=799 URL を sitemap/indexing 対象に追加。
 *   city-category は municipality×category で規模が大きいため population/economy 維持。
 */
export const INDEXABLE_AREA_CATEGORIES: readonly CategoryKey[] = CATEGORY_KEYS.filter(
  (key) => !(key in NON_INDEXABLE_AREA_CATEGORIES)
);

const INDEXABLE_AREA_CATEGORIES_SET = new Set<string>(
  INDEXABLE_AREA_CATEGORIES
);

const KNOWN_PUBLISHED_BLOG_SLUGS = new Set(
  SITEMAP_BLOG_ENTRIES.map(({ slug }) => slug)
);

/**
 * city データの `parentAreaCode` は、政令指定都市の区だけ市コードを指す。
 * URL の親は常に都道府県なので、最大 2 段たどって都道府県コードへ正規化する。
 */
function prefectureCodeForCity(cityCode: string): string | null {
  const city = lookupArea(cityCode);
  if (!city || city.areaType !== 'city') return null;

  const parent = lookupArea(city.parentAreaCode);
  if (!parent) return null;
  if (parent.areaType === 'prefecture') return parent.areaCode;
  if (parent.areaType !== 'city') return null;

  const prefecture = lookupArea(parent.parentAreaCode);
  return prefecture?.areaType === 'prefecture' ? prefecture.areaCode : null;
}

/**
 * 都道府県コード（01000〜47000）の妥当性判定。
 * 5 桁数字かつ prefNum 01〜47、末尾 `000` のみ有効。
 */
export function isValidPrefCode(code: string): boolean {
  return PREFECTURE_AREA_CODE_RE.test(code);
}

export const UrlPolicy = {
  area: {
    indexableCategories: INDEXABLE_AREA_CATEGORIES,
    isIndexableCategory: (cat: string): boolean =>
      INDEXABLE_AREA_CATEGORIES_SET.has(cat),
    isValidPrefCode,
  },
  city: {
    isKnownUnderPrefecture: (areaCode: string, cityCode: string): boolean =>
      prefectureCodeForCity(cityCode) === areaCode,
    /** 索引・sitemap の対象 (市区町村の対象集合。データブックを持つ市区町村)。 */
    isIndexable: isPublishableCity,
  },
  /**
   * city-category (/areas/{pref}/cities/{city}/{category})。
   * 旧ページは主要チャートが空のまま 200 を返して soft 404 を発生させたため、
   * middleware で city profile へ恒久転送する。新しい市区町村データは
   * /municipalities/ranking/* を正規URLとする。
   */
  cityCategory: {
    isKnown: (cat: string): boolean => LEGACY_CATEGORY_KEYS_SET.has(cat),
  },
  ranking: {
    isKnown: (key: string): boolean => KNOWN_RANKING_KEYS.has(key),
    isGone: (key: string): boolean => GONE_RANKING_KEYS.has(key),
    isIndexable: (key: string): boolean => INDEXABLE_RANKING_KEYS.has(key),
    /**
     * sitemap 出力対象判定 (2026-05-31 改訂):
     *   削除済みでなく、known（200 を返す）かつ SITEMAP_RANKING_KEYS に含まれるキー。
     *
     * SITEMAP_RANKING_KEYS は「複数週 GSC impressions の和集合 + 既存 INDEXABLE」で、
     * 過去に検索表示された実績がある（= indexed 済みの可能性が高い）キーを保守的に拾う。
     * 一度も impressions を得ていない長期 crawled-not-indexed の長尾だけを sitemap から外し、
     * クロール予算を温存して「未登録」滞留を減らす。
     *
     * 2026-05-05 の失敗（単一週 Impressions≥1 = 338 件に絞り 1,584 件が消えてインデックス
     * 大量削除）を回避するため、(a) 単一週でなく全週和集合、(b) 既存 INDEXABLE を内包、
     * (c) 生成セットが空なら KNOWN 全件にフォールバック、の三重の安全弁を持つ。
     * 再生成: node .claude/scripts/gsc/build-sitemap-ranking-keys.cjs
     */
    shouldIncludeInSitemap: (key: string): boolean => {
      if (GONE_RANKING_KEYS.has(key)) return false;
      if (!KNOWN_RANKING_KEYS.has(key)) return false;
      // 安全弁: 生成失敗等で空なら現行挙動 (KNOWN 全件) にフォールバック
      if (SITEMAP_RANKING_KEYS.size === 0) return true;
      return SITEMAP_RANKING_KEYS.has(key);
    },
  },
  tag: {
    isKnown: (key: string): boolean => KNOWN_TAG_KEYS.has(key),
    isGone: (key: string): boolean => GONE_TAG_KEYS.has(key),
  },
  theme: {
    isKnown: (slug: string): boolean => KNOWN_THEME_SLUGS.has(slug),
  },
  /**
   * `/japan/<slug>` — 日本全国値のみを扱う面 (GEO-SCOPE-SEPARATION-01)。
   * `/themes/*` (47都道府県比較) とは別のデータ契約・別の known 集合を持つ。
   * 混同しないよう `theme.isKnown` を流用せず独立の判定を持つ。
   */
  japan: {
    isKnown: (slug: string): boolean => KNOWN_JAPAN_SLUGS.has(slug),
  },
  // URL 原則 (2026-11-13 オーナー決定): サーバーが描き分ける違いはパスで表す。`?` はサイト内検索だけ。
  // 検索に出さない画面操作の状態 (ページ送り・自治体名検索) は URL に載せない。
  // 旧クエリ (?pref= / ?q= / ?page=) は middleware が 301 で畳む。クエリを読むページは
  // `__tests__/search-params-contract.test.ts` の許可リストで固定している (縮小専用)。
  municipality: {
    // 「全国の市区町村を比べる」ページの slug (都道府県のテーマ名。2026-10-31 IA-REGION-THEME-01)
    isKnownTheme: (slug: string): boolean => isMunicipalityThemePageSlug(slug),
    isKnownRanking: (key: string): boolean =>
      KNOWN_MUNICIPALITY_RANKING_KEYS.has(key),
    /**
     * 県名×市区町村ランキング (`/municipalities/ranking/<key>/<県コード>`) がある指標と県の組か (MUNI-PREF-RANKING-ROUTE-01)。
     * 組があるときだけ `?pref=<県コード>` の絞り込みを県別ページへ 301 する。値のある自治体が少ない県の組は無い。
     */
    hasPrefectureRanking: (key: string, prefCode: string): boolean =>
      KNOWN_MUNICIPALITY_RANKING_KEYS.has(key) &&
      isValidPrefCode(prefCode) &&
      isMunicipalityPrefectureRankingPage(key, prefCode),
  },
  blog: {
    isKnownPublished: (slug: string): boolean =>
      KNOWN_PUBLISHED_BLOG_SLUGS.has(slug),
    isGone: (slug: string): boolean => GONE_BLOG_SLUGS.has(slug),
    /**
     * 未公開 (published:false) の記事。恒久削除 (isGone) とは別概念で、
     * R2 blog snapshot から自動生成される (再公開すれば自動的に外れる)。
     * middleware で前段短絡しないと OpenNext が焼き付けた notFound prerender が
     * HTTP 200 +「記事が見つかりません」として永久配信される (2026-07-24 実測)。
     */
    isUnpublished: (slug: string): boolean => UNPUBLISHED_BLOG_SLUGS.has(slug),
  },
} as const;
