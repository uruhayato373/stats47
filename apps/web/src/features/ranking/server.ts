import "server-only";

// 実体は lib/ に置く (home が barrel を経由せず読めるようにするため)。
export { getFeaturedRankings } from "./lib/get-featured-rankings";

// サーバーコンポーネントの再エクスポート (app/ から使われるものだけ個別に。
// RankingKeyPage の他 section は RankingPageClientShell が相対 import で直接使う)
export { FeaturedRankings } from "./components/FeaturedRankings";
// パンくずは共通の Breadcrumbs (@/components/layout/Breadcrumbs) を RankingPageClientShell が直接使う。
export { RankingPageClientShell } from "./components/RankingKeyPage/RankingPageClientShell";
export { RankingPageHeadAssets } from "./components/RankingKeyPage/RankingPageHeadAssets";

// Cached category items reader (R2) — server-only を server entry に閉じ込め、app/ から index 経由でなく server から参照させる
export { readRankingItemsByCategory } from "./lib/cached-category-items";
export { buildFeaturedRankingCardModel } from "./lib/build-featured-ranking-card-model";
// 見せ方 (?norm=) を含めて値を読む唯一の経路 (ランキングのページと調査のページの注目欄が共用する)
export { fetchRankingValuesAction } from "./actions/fetch-ranking-values";
export { rankingTop1Label, rankingTop1Value } from './lib/ranking-top1-label';

export { loadRankingPageModel } from "./services/load-ranking-page-model";
export { getRankingPageMetadata } from "./services/ranking-page-route";
