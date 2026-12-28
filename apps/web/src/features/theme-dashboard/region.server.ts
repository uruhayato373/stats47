import "server-only";

/**
 * 県・市区町村のページ (`/areas/*`) が使う最小の入口。
 *
 * `./server` はテーマの詳細ページ一式 (ThemePageLayout・ThemeDashboardClient・全テーマの章の部品) も export する。
 * Next.js は import した先の client component をページの初期 JS に全部載せるので、解説の部品 1 つのために
 * 県ページがテーマの詳細の JS を読んでいた (TRAFFIC-WEB-PERF-01)。ここには詳細ページの部品を足さない
 * (`__tests__/region-entry-graph.test.ts` が止める)。
 */
export { ALL_THEMES } from "./config/all-themes";
export { AREA_THEMES, isAreaTheme } from "./config/area-theme-slugs";
export { MUNICIPALITY_SWITCHER_THEMES } from "./config/theme-switcher-themes";
export { prefectureCityOptions } from "./lib/prefecture-city-options";
export { readAreaThemeCommentary } from "./lib/read-area-theme-commentary";
export { AreaThemeCommentarySection } from "./components/AreaThemeCommentarySection";
export { buildFaqStructuredData } from "./lib/theme-seo";
