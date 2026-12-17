import 'server-only';

import { forMunicipalityTheme } from '@stats47/data-configs/geo-scope';

import { ALL_THEMES } from './all-themes';
import { isAreaTheme } from './area-theme-slugs';

import type { ThemeSwitcherTheme } from '../components/ThemeSwitcher';

/**
 * テーマ切替とサイドナビへ渡す一覧 (ALL_THEMES を SSOT に導出)。
 * ブラウザ側の部品が ALL_THEMES を直接読むと、全テーマの指標定義 (本番ビルドで 324KB のチャンク) が
 * 各テーマページに入るので、サーバーで名前とキーだけにして props で渡す (2026-10-21)。
 */
const optionFor = (theme: (typeof ALL_THEMES)[number]): ThemeSwitcherTheme => ({
  themeKey: theme.themeKey,
  title: theme.title,
  isAreaTheme: isAreaTheme(theme.themeKey),
});

export const THEME_SWITCHER_THEMES = ALL_THEMES.map(optionFor);

// 市区町村を選択中は本文と同じ指標の題をパンくず・切替候補にも使う。
export const MUNICIPALITY_SWITCHER_THEMES = ALL_THEMES.map(theme => optionFor(forMunicipalityTheme(theme)));
