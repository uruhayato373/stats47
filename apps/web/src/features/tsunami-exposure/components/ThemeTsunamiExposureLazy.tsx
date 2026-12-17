'use client';

import dynamic from 'next/dynamic';

/**
 * 津波の章の client 部品を、この章を描くテーマのときだけ読み込む。サーバー部品から直接 import すると
 * 全テーマの詳細ページの先読み JS に入る (THEME-DETAIL-CLIENT-PRELOAD-01)。
 */
export const ThemeTsunamiExposureLazy = dynamic(() =>
  import('./ThemeTsunamiExposureClient').then((m) => m.ThemeTsunamiExposureClient),
);
