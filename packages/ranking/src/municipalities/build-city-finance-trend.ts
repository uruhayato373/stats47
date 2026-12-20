import { prefectureAreaCodeOf } from '@stats47/area';

import {
  CITY_FINANCE_TREND_METRIC_KEYS,
  CITY_FINANCE_TREND_YEARS,
  type CityFinanceTrendCity,
  type CityFinanceTrendMetric,
  type CityFinanceTrendMetricKey,
  type CityFinanceTrendSeries,
  type CityFinanceTrendSnapshot,
} from '../types/city-finance-trend';

/** 市区町村の観測値 (cities.json) の行のうち、この派生物が読む項目 */
export interface CityFinanceObservationRow {
  areaCode: string;
  yearCode: string;
  value: number | null;
  unit?: string;
}

export interface BuildCityFinanceTrendInput {
  /** 指標ごとの観測値 (cities.json の rows) */
  observations: Record<CityFinanceTrendMetricKey, CityFinanceObservationRow[]>;
  /** 市区町村コード (5 桁) → 市町村類型 */
  typeByCode: ReadonlyMap<string, string>;
}

/** 中央値の丸め (小数 4 桁)。値は 1〜2 桁の小数なので、見た目も並びも変えずに、バイト列を安定させる */
const MEDIAN_DECIMALS = 4;

export function cityFinanceMedian(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const raw = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const scale = 10 ** MEDIAN_DECIMALS;
  return Math.round(raw * scale) / scale;
}

/**
 * 県ごとの推移を作る。値が null の行 (行政区・値の無い年度) は、中央値の母集団にも入れない。
 * 類型の中央値は全国の同じ類型の団体で数え、その県の団体が属する類型の分だけ書く。
 */
export function buildCityFinanceTrend({
  observations,
  typeByCode,
}: BuildCityFinanceTrendInput): Map<string, CityFinanceTrendSnapshot> {
  const years = [...CITY_FINANCE_TREND_YEARS];
  const yearIndex = new Map(years.map((year, index) => [String(year), index]));

  // 指標 → 団体 → 年度の並び
  const seriesByMetric = new Map<CityFinanceTrendMetricKey, Map<string, CityFinanceTrendSeries>>();
  const unitByMetric = new Map<CityFinanceTrendMetricKey, string>();
  for (const key of CITY_FINANCE_TREND_METRIC_KEYS) {
    const byCity = new Map<string, CityFinanceTrendSeries>();
    for (const row of observations[key]) {
      const index = yearIndex.get(row.yearCode);
      if (index === undefined || row.value === null || !Number.isFinite(row.value)) continue;
      const series = byCity.get(row.areaCode) ?? years.map(() => null);
      series[index] = row.value;
      byCity.set(row.areaCode, series);
      if (row.unit && !unitByMetric.has(key)) unitByMetric.set(key, row.unit);
    }
    seriesByMetric.set(key, byCity);
  }

  const medianPerYear = (cities: readonly CityFinanceTrendSeries[]): CityFinanceTrendSeries =>
    years.map((_, index) => cityFinanceMedian(cities.flatMap((series) => series[index] ?? [])));

  // 全国と、類型ごとの中央値
  const nationalByMetric = new Map<CityFinanceTrendMetricKey, CityFinanceTrendSeries>();
  const typeMedians = new Map<CityFinanceTrendMetricKey, Map<string, CityFinanceTrendSeries>>();
  for (const key of CITY_FINANCE_TREND_METRIC_KEYS) {
    const byCity = seriesByMetric.get(key)!;
    nationalByMetric.set(key, medianPerYear([...byCity.values()]));
    const grouped = new Map<string, CityFinanceTrendSeries[]>();
    for (const [code, series] of byCity) {
      const type = typeByCode.get(code);
      if (type) grouped.set(type, [...(grouped.get(type) ?? []), series]);
    }
    typeMedians.set(key, new Map([...grouped].map(([type, list]) => [type, medianPerYear(list)])));
  }

  const cityCodes = new Set<string>();
  for (const byCity of seriesByMetric.values()) for (const code of byCity.keys()) cityCodes.add(code);

  // 県ごとにまとめる
  const snapshots = new Map<string, CityFinanceTrendSnapshot>();
  for (const code of [...cityCodes].sort()) {
    const prefectureCode = prefectureAreaCodeOf(code);
    let snapshot = snapshots.get(prefectureCode);
    if (!snapshot) {
      snapshot = { schemaVersion: 1, prefectureCode, years, metrics: {}, cities: {} };
      snapshots.set(prefectureCode, snapshot);
    }
    const city: CityFinanceTrendCity = { type: typeByCode.get(code) ?? null, values: {} };
    for (const key of CITY_FINANCE_TREND_METRIC_KEYS) {
      const series = seriesByMetric.get(key)!.get(code);
      if (!series) continue;
      city.values[key] = series;
      const metric: CityFinanceTrendMetric = snapshot.metrics[key] ?? {
        unit: unitByMetric.get(key) ?? '',
        national: nationalByMetric.get(key)!,
        types: {},
      };
      snapshot.metrics[key] = metric;
      const typeSeries = city.type ? typeMedians.get(key)!.get(city.type) : undefined;
      if (city.type && typeSeries) metric.types[city.type] = typeSeries;
    }
    snapshot.cities[code] = city;
  }
  return snapshots;
}
