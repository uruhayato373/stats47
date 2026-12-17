import "server-only";

export { ALL_THEMES } from "./config/all-themes";

// Server Component
export { ThemePageLayout } from "./components/ThemePageLayout";

// Client Component（テーマ切替）。bespoke ページが barrel 経由で使うため再 export する
// （app 層からの feature/components 直 import は no-restricted-imports で禁止）。
export { ThemeSwitcher } from "./components/ThemeSwitcher";
export { THEME_SWITCHER_THEMES, MUNICIPALITY_SWITCHER_THEMES } from './config/theme-switcher-themes';
export { ThemeSideNav } from "./components/ThemeSideNav";
export { ThemeDashboardClient } from "./components/ThemeDashboardClient";

// Server-only loader
export { loadThemeData } from "./lib/load-theme-data";
export { areaThemeDescription, getAreaThemeHighlights } from "./lib/area-theme-highlights";
// 県のページの解説 (AREA-THEME-COMMENTARY-01)
export { readAreaThemeCommentary } from "./lib/read-area-theme-commentary";
// 県のトップ (/areas/<県>) も同じ解説の部品と FAQPage の組み立てを使う
export { AreaThemeCommentarySection } from "./components/AreaThemeCommentarySection";
export { buildFaqStructuredData } from "./lib/theme-seo";
// 指標 → それを使う公開テーマ (ランキング・ブログ・エリアからの回遊)
export { listRelatedThemesForRankingKeys, type RelatedThemeLink } from "./lib/related-themes-by-metric";
export {
  THEME_PREFECTURE_COOKIE_NAME,
  resolveInitialThemePrefecture,
  resolveThemePrefectureCode,
} from "./lib/theme-prefecture-preference";

export { ThemeAreaHeader } from "./components/ThemeAreaHeader";

// 地域の Sheet に出す 1 つの県の市区町村 (2026-10-31 IA-REGION-THEME-01)
export { prefectureCityOptions } from './lib/prefecture-city-options';

// 県ごとのページを持つテーマか (全テーマ定義を読むのでサーバーの入口から出す。2026-10-31)
export { isAreaTheme } from './config/area-theme-slugs';
export { buildThemeDescription, buildThemeTitle, readThemeLeadFact, themeLeadLabels } from "./lib/theme-seo";
