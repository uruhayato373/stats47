import data from '../../../../data/geo/analyses/content-lifecycle.json';
import { GEO_ANALYSES, GEO_PUBLISHED_ANALYSES } from './analyses';
import { GEO_LAYERS } from './layers';
import { PREFECTURE_AREA_CODES, to2DigitPrefCode } from '@stats47/area';

/** Geoの公開・索引・リダイレクトを同じ集合から決定する。 */
export const GEO_STAGES = ['population', 'overlap', 'audit'] as const;
export const GEO_PREF_CODES = PREFECTURE_AREA_CODES.map(to2DigitPrefCode);
export const GEO_ANALYSIS_SLUGS = GEO_ANALYSES.map((a) => a.slug);
/** 索引に載せる途中段階の着地 (県×段階)。記録の正本は台帳 `geo.content-lifecycle` の stageLandings。 */
export const GEO_STAGE_LANDINGS: readonly string[] = [...new Set(data.stageLandings)];
export const GEO_INDEXABLE_ROUTES = [
  '/geo',
  '/geo/compare',
  '/geo/method',
  '/geo/data-catalog',
  '/geo/layers',
  ...GEO_LAYERS.map((layer) => `/geo/layers/${layer.slug}`),
  // 索引に載せるのは公開中 (status が ready) の分析だけ。URL の解決は全分析で行う。
  ...GEO_PUBLISHED_ANALYSES.map((analysis) => `/geo/${analysis.slug}`),
  ...GEO_STAGE_LANDINGS,
];

/**
 * 分析を 1 つの県で開くリンク先。県別の着地ページがある組はそこを、無い組は転送先の `?pref=` を直接指す
 * (`/geo/<分析>/<県>/overlap` をどの県にも書くと、着地の無い県は毎回 301 を経由する)。
 */
export function geoPrefectureHref(analysisSlug: string, prefCode: string): string {
  const landing = `/geo/${analysisSlug}/${prefCode}/overlap`;
  return GEO_STAGE_LANDINGS.includes(landing) ? landing : `/geo/${analysisSlug}?pref=${prefCode}`;
}

export function resolveGeoStageRoute(
  path: string
):
  | { kind: 'landing'; canonical: string }
  | { kind: 'redirect'; canonical: string; prefCode: string; stage: string }
  | null {
  const match = path.match(/^\/geo\/([^/]+)\/(\d{2})\/([^/]+)$/);
  if (!match) return null;
  const [, slug, prefCode, stage] = match;
  if (
    !GEO_ANALYSIS_SLUGS.some((s) => s === slug) ||
    !GEO_PREF_CODES.includes(prefCode) ||
    !(
      GEO_STAGES.some((s) => s === stage) ||
      (slug === 'population-public-facility-access' && stage === 'facilities')
    )
  )
    return null;
  return GEO_STAGE_LANDINGS.includes(path)
    ? { kind: 'landing', canonical: path }
    : { kind: 'redirect', canonical: `/geo/${slug}`, prefCode, stage };
}
