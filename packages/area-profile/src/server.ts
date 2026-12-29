import "server-only";

/**
 * @stats47/area-profile/server
 *
 * サーバーサイド専用: リポジトリ、バッチサービスを提供。
 */

export type {
  AreaProfileBatchProgress,
  AreaProfileData,
  AreaProfileSummary,
  BatchLog,
  StrengthWeaknessItem,
} from "./types";

export { extractStrengthsAndWeaknesses } from "./utils";

// 完全DBレス (Phase F): D1 area_profiles の repository / run-batch service は削除済。
// 県の profile.json は読み手 0 になったため生成ごと廃止 (AREA-PROFILE-JSON-RETIRE-01)。県は databook.json を使う。
// 市区町村の profile.json も 2026-10-21 に廃止した。市区町村ページは @stats47/ranking の
// 市区町村データブック (app/areas/<県>/cities/<市区町村>/databook.json) を読む。

// 県データブック (Phase 2): template 参照指標の値+全国順位を焼き込む snapshot。
export { readAreaDatabookFromR2 } from "./repositories/read-area-databook-snapshot";
export {
  exportAreaDatabookSnapshot,
  buildAreaDatabookSnapshots,
} from "./exporters/area-databook-snapshot";
export type {
  AreaDatabookSnapshot,
  DatabookHighlightMeta,
  DatabookKakeiTopItem,
  DatabookMetricValue,
  DatabookAgriItem,
} from "./types/databook-snapshot";
export { readAreaTopRanksFromR2 } from "./repositories/read-area-top-ranks-snapshot";
export type { AreaTopRankItem, AreaTopRanksSnapshot } from "./types/top-ranks-snapshot";
export { AREA_DATABOOK_SCHEMA_VERSION } from "./types/databook-snapshot";
export {
  assertAreaHighlightsHealthy,
  checkAreaHighlights,
} from "./highlights/check-area-highlights";
