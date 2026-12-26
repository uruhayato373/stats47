/**
 * 県の条件を持ったまま市区町村の比較へ移る行き先 (GROWTH-QUEUE B3・2026-12-26)。
 *
 * 県・市区町村のページから指標や分野へ移るとき、全国版に落とすと県の条件が消える。県内のページがあればそこへ、
 * 無ければ全国版へつなぐ。どちらもパスで表し、クエリは使わない。
 */
import { hrefFor } from '@stats47/data-configs/content/href';
import { isMunicipalityPrefectureRankingPage } from '@stats47/data-configs/geo-scope';
import { isMunicipalityThemePageSlug, municipalityThemePageSlugFor } from '@stats47/data-configs/geo-scope/scope-theme-map';

/** 市区町村の指標。県内ランキングのページがある指標と県の組はそこへ */
export function municipalityMetricHref(rankingKey: string, prefCode: string): string {
  return isMunicipalityPrefectureRankingPage(rankingKey, prefCode)
    ? hrefFor('municipality-pref-ranking', { rankingKey, prefCode })
    : hrefFor('municipality-ranking', { rankingKey });
}

/** 市区町村テーマ (または対応する都道府県テーマ) の slug から、県内の市区町村を比べるページへ */
export function municipalityThemeHrefInPrefecture(slug: string, prefCode: string): string {
  const themeSlug = municipalityThemePageSlugFor(slug);
  return themeSlug && isMunicipalityThemePageSlug(themeSlug)
    ? hrefFor('area-theme-cities', { areaCode: prefCode, themeSlug })
    : hrefFor('municipality-theme', { themeSlug: slug });
}
