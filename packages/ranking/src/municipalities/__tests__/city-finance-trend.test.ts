import { describe, expect, it } from 'vitest';

import { parseCityFinanceTrendSnapshot } from '../../repositories/schemas/municipality-ranking.schemas';
import { CITY_FINANCE_TREND_METRIC_KEYS, type CityFinanceTrendMetricKey } from '../../types/city-finance-trend';
import { buildCityFinanceTrend, cityFinanceMedian, type CityFinanceObservationRow } from '../build-city-finance-trend';

const KEY = 'current-balance-ratio-city' satisfies CityFinanceTrendMetricKey;

function observations(rows: Array<[code: string, year: string, value: number | null]>) {
  const empty = Object.fromEntries(CITY_FINANCE_TREND_METRIC_KEYS.map((key) => [key, [] as CityFinanceObservationRow[]]));
  return {
    ...empty,
    [KEY]: rows.map(([areaCode, yearCode, value]) => ({ areaCode, yearCode, value, unit: '％' })),
  } as Record<CityFinanceTrendMetricKey, CityFinanceObservationRow[]>;
}

describe('cityFinanceMedian', () => {
  it('偶数個は中央の 2 つの平均、奇数個は真ん中の値、空は null を返す', () => {
    expect(cityFinanceMedian([4, 1, 3, 2])).toBe(2.5);
    expect(cityFinanceMedian([9, 1, 5])).toBe(5);
    expect(cityFinanceMedian([])).toBeNull();
  });
});

describe('buildCityFinanceTrend', () => {
  const typeByCode = new Map([
    ['01100', 'A'],
    ['01101', 'A'],
    ['01102', 'A'],
    ['02201', 'B'],
  ]);
  const rows: Array<[string, string, number | null]> = [
    ['01100', '2024', 10], ['01101', '2024', 20], ['01102', '2024', 60], ['02201', '2024', 100],
    ['01100', '2023', 8], ['01101', '2023', null],
    ['01100', '2019', 999], // 範囲外の年度は読まない
  ];
  const result = buildCityFinanceTrend({ observations: observations(rows), typeByCode });

  it('県ごとに 5 年の配列へ並べ、値の無い年度は null にする', () => {
    const hokkaido = result.get('01000')!;
    expect(hokkaido.years).toEqual([2020, 2021, 2022, 2023, 2024]);
    expect(hokkaido.cities['01100'].values[KEY]).toEqual([null, null, null, 8, 10]);
    expect(hokkaido.cities['01101'].values[KEY]).toEqual([null, null, null, null, 20]);
    expect([...result.keys()]).toEqual(['01000', '02000']);
  });

  it('全国の中央値は、その年に値のある全団体で数える (県の外も含む)', () => {
    // 2024: 10・20・60・100 → (20+60)/2。2023: 8 だけ
    expect(result.get('01000')!.metrics[KEY]!.national).toEqual([null, null, null, 8, 40]);
    expect(result.get('02000')!.metrics[KEY]!.national).toEqual([null, null, null, 8, 40]);
  });

  it('類型の中央値は同じ類型の団体だけで数え、その県の団体が属する類型だけを書く', () => {
    const hokkaido = result.get('01000')!.metrics[KEY]!;
    expect(Object.keys(hokkaido.types)).toEqual(['A']);
    expect(hokkaido.types.A).toEqual([null, null, null, 8, 20]);
    expect(result.get('02000')!.metrics[KEY]!.types.B).toEqual([null, null, null, null, 100]);
    expect(result.get('01000')!.cities['01100'].type).toBe('A');
  });

  it('類型が分からない団体は type が null で、類型の中央値には入らない', () => {
    const withUntyped = buildCityFinanceTrend({
      observations: observations([['01100', '2024', 10], ['01999', '2024', 1000]]),
      typeByCode: new Map([['01100', 'A']]),
    }).get('01000')!;
    expect(withUntyped.cities['01999'].type).toBeNull();
    expect(withUntyped.metrics[KEY]!.types.A).toEqual([null, null, null, null, 10]);
  });

  it('出力は schema を通り、年の数と並びの長さが違えば例外にする', () => {
    const snapshot = result.get('01000')!;
    expect(parseCityFinanceTrendSnapshot(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot);
    const broken = JSON.parse(JSON.stringify(snapshot));
    broken.cities['01100'].values[KEY] = [1, 2];
    expect(() => parseCityFinanceTrendSnapshot(broken)).toThrow(/series length/);
  });
});
