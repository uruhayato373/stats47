'use client';

import { TrendChart } from '@/components/charts/TrendChart';

import type { CityFinanceTrendView } from '../lib/city-finance-trend-view';

/**
 * 市区町村の財政の推移の図。サーバーのページから関数を渡せないので、値と年度の書式はここで決める
 * (県の財政のページの推移と同じ TrendChart。値は市区町村ランキングのタイルと同じ小数 2 桁まで)。
 */
export function CityFinanceTrendChart({ view, label, unit }: { view: CityFinanceTrendView; label: string; unit: string }) {
  return (
    <TrendChart
      axis="years"
      points={view.points}
      referenceSeries={view.references}
      label={label}
      unit={unit}
      formatValue={(value) => value.toLocaleString('ja-JP', { maximumFractionDigits: 2 })}
      formatYear={(year) => `${year}年度`}
    />
  );
}
