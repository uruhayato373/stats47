'use client';

import dynamic from 'next/dynamic';

/**
 * この章の client 部品を、章を描くテーマのときだけ読み込む。サーバー部品から直接 import すると
 * 全テーマの詳細ページの先読み JS に入る (THEME-DETAIL-CLIENT-PRELOAD-01)。
 */
export const ThemePropertyPriceDistributionClientLazy = dynamic(() =>
  import('./ThemePropertyPriceDistributionClient').then((m) => m.ThemePropertyPriceDistributionClient),
);
