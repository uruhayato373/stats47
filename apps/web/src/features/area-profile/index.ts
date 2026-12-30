/**
 * Area Profile Domain Public API
 *
 * 地域プロファイルの表示機能を提供する統一インターフェース。
 *
 * @module AreaProfileDomain
 */

// クライアントコンポーネント
export { AreaProfilePageClient } from './components/AreaProfilePageClient';
export { AreaPageNav } from './components/AreaPageNav';
export { AreaSubPage } from './components/AreaSubPage';
export { AreaTopRanksSection, AreaTopRanksPreview } from './components/AreaTopRanks';
export { RelatedAreas } from './components/RelatedAreas';
export { CitiesNavCard } from './components/CitiesNavCard';
export { CityPageFooter } from './components/CityPageFooter';
export { CityDatabookView } from './components/CityDatabookView';
export { CityFlowSection } from './components/CityFlowSection';
export { CityAccessSection } from './components/CityAccessSection';
export { CityProducersSection } from './components/CityProducersSection';
export { CityProfileSections } from './components/CityProfileSections';
export { AreaRelatedRankingsCard } from './components/AreaRelatedRankingsCard';
export { AreaRelatedBlogArticles } from './components/AreaRelatedBlogArticles';
export { AreaHighlightList, type AreaHighlightListItem } from './components/AreaHighlightList';

// チャートセクション（Server Component）
export { AreaChartSection } from './components/AreaChartSection';

// ユーティリティ
export {
  generateAreaProfileBreadcrumbStructuredData,
  generateAreaProfileStructuredData,
} from './utils/generate-structured-data';
export { generateAreaMetadata } from './utils/generate-area-metadata';
export { getCityRouteContext } from './utils/city-route-context';

// 都道府県選択（home / category / /areas 共通）
export { PrefectureNavigator } from './components/PrefectureNavigator';
