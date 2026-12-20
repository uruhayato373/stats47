import type { ChartPoint, TrendReferenceSeries } from '@/components/charts/TrendChart';

import type { CityFinanceTrendSeries, CityFinanceTrendSnapshot } from '@stats47/ranking';

/** 全国の中央値の線の名前 */
export const CITY_FINANCE_NATIONAL_LABEL = '全国の中央値';

export interface CityFinanceTrendView {
  /** その町の推移 (値のある年度だけ) */
  points: ChartPoint[];
  /** 比べる線。1 本目は同じ類型の中央値 (類型が分かるとき)、最後は全国の中央値 */
  references: TrendReferenceSeries[];
}

/** 市町村類型の中央値の線の名前 (「Ⅱ－２」「中核市」などをそのまま入れる) */
export const cityFinanceTypeLabel = (type: string): string => `同じ類型 (${type}) の中央値`;

const toPoints = (years: readonly number[], series: CityFinanceTrendSeries | undefined): ChartPoint[] =>
  series ? years.flatMap((year, index) => (series[index] === null || series[index] === undefined ? [] : [{ year, value: series[index]! }])) : [];

/**
 * 1 つの市区町村の 1 指標の推移の図の材料。線にできる年度が 2 つに満たなければ null (数値タイルだけを出す)。
 * 値はすべて照合した観測値から作った派生ファイルのもので、写しの値は混ぜない。
 */
export function cityFinanceTrendView(
  trend: CityFinanceTrendSnapshot | null,
  cityCode: string,
  metricKey: keyof CityFinanceTrendSnapshot['metrics']
): CityFinanceTrendView | null {
  const city = trend?.cities[cityCode];
  const metric = trend?.metrics[metricKey];
  if (!trend || !city || !metric) return null;
  const points = toPoints(trend.years, city.values[metricKey]);
  if (points.length < 2) return null;
  const references: TrendReferenceSeries[] = [];
  const typeSeries = city.type ? metric.types[city.type] : undefined;
  if (city.type && typeSeries) references.push({ label: cityFinanceTypeLabel(city.type), points: toPoints(trend.years, typeSeries) });
  references.push({ label: CITY_FINANCE_NATIONAL_LABEL, points: toPoints(trend.years, metric.national) });
  return { points, references };
}
