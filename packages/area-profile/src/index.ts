/**
 * @stats47/area-profile
 *
 * 地域プロファイルの型定義とユーティリティを提供。
 */

export type {
  AreaProfileBatchProgress,
  AreaProfileData,
  AreaProfileSummary,
  BatchLog,
  StrengthWeaknessItem,
} from "./types";

export {
  buildAreaProfileRows,
  computePercentile,
  extractStrengthsAndWeaknesses,
  type AreaProfileRow,
  type AreaRankingData,
} from "./utils";

// 県・市区町村の「特徴」の唯一の選定関数 (AREA-HIGHLIGHTS-SSOT-01)。Web と SNS が共用する。
export * from "./highlights";
export type {
  AreaDatabookSnapshot,
  DatabookHighlightMeta,
  DatabookKakeiTopItem,
  DatabookMetricValue,
} from "./types/databook-snapshot";
export { areaDatabookKeyPath } from "./types/databook-snapshot";

// 市区町村ページの「よくある質問」(データブックの値から決まった文で組む。MUNI-CITY-PAGE-SNIPPET-01)
export { buildCityFaq, CITY_FAQ_ELDERLY_KEY, type CityFaqItem } from "./city-faq/build-city-faq";
