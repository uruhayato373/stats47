'use client';

import dynamic from 'next/dynamic';

/**
 * 章の部品そのものが client component のもの。registry (server) から直接 import すると
 * 全テーマの詳細ページの先読み JS に入るので、client 側の dynamic import で分ける
 * (THEME-DETAIL-CLIENT-PRELOAD-01)。
 */
export const ThemeDepopulationMedicalLazy = dynamic(() =>
  import('@/features/depopulation-medical').then((m) => m.ThemeDepopulationMedicalSection),
);
export const ThemeStationPassengersLazy = dynamic(() =>
  import('@/features/station-passengers').then((m) => m.ThemeStationPassengersSection),
);
export const ThemeSunshineMapLazy = dynamic(() =>
  import('@/features/sunshine-map').then((m) => m.ThemeSunshineMapSection),
);
