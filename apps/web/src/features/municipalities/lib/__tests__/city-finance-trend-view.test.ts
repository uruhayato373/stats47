import { describe, expect, it } from 'vitest';

import { CITY_FINANCE_NATIONAL_LABEL, cityFinanceTrendView } from '../city-finance-trend-view';

import type { CityFinanceTrendSnapshot } from '@stats47/ranking';

const KEY = 'current-balance-ratio-city';

const trend: CityFinanceTrendSnapshot = {
  schemaVersion: 1,
  prefectureCode: '01000',
  years: [2020, 2021, 2022, 2023, 2024],
  metrics: {
    [KEY]: { unit: '％', national: [90, 91, 92, 93, 94], types: { 'Ⅰ－２': [80, 81, 82, null, 84] } },
  },
  cities: {
    '01403': { type: 'Ⅰ－２', values: { [KEY]: [39.4, 46.8, null, 47.8, 52.8] } },
    '01404': { type: null, values: { [KEY]: [50, null, null, null, null] } },
    '01405': { type: null, values: { [KEY]: [50, 51, 52, 53, 54] } },
  },
};

describe('cityFinanceTrendView', () => {
  it('その町・同じ類型・全国の線を、値のある年度だけで返す', () => {
    const view = cityFinanceTrendView(trend, '01403', KEY)!;
    expect(view.points).toEqual([
      { year: 2020, value: 39.4 }, { year: 2021, value: 46.8 }, { year: 2023, value: 47.8 }, { year: 2024, value: 52.8 },
    ]);
    expect(view.references.map((reference) => reference.label)).toEqual(['同じ類型 (Ⅰ－２) の中央値', CITY_FINANCE_NATIONAL_LABEL]);
    expect(view.references[0].points.map((point) => point.year)).toEqual([2020, 2021, 2022, 2024]);
    expect(view.references[1].points).toHaveLength(5);
  });

  it('類型が分からない町は、全国の線だけを返す', () => {
    const view = cityFinanceTrendView(trend, '01405', KEY)!;
    expect(view.references.map((reference) => reference.label)).toEqual([CITY_FINANCE_NATIONAL_LABEL]);
  });

  it('値のある年度が 2 つに満たない町・派生ファイルに無い町・派生ファイルが無い県は null を返す', () => {
    expect(cityFinanceTrendView(trend, '01404', KEY)).toBeNull();
    expect(cityFinanceTrendView(trend, '99999', KEY)).toBeNull();
    expect(cityFinanceTrendView(null, '01403', KEY)).toBeNull();
  });
});
