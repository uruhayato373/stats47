import { PREFECTURE_AREA_CODES } from '@stats47/area';
import { CITY_FINANCE_TREND_METRIC_KEYS, cityFinanceMedian, type CityFinanceTrendMetricKey, type CityFinanceTrendSnapshot } from '@stats47/ranking';

import type { SingleEntityRow } from '@stats47/stats-r2/types';

type Observation = Pick<SingleEntityRow, 'areaCode' | 'yearCode' | 'unit' | 'value'>;

function valuesByYear(rows: readonly Observation[], unit: string) {
  const years = new Map<string, Map<string, number | null>>();
  for (const row of rows) {
    if (!/^\d{4}$/.test(row.yearCode)) continue;
    const values = years.get(row.yearCode) ?? new Map<string, number | null>();
    // 重複・単位の変更・欠測を 0 として扱わない
    const valid = !values.has(row.areaCode) && row.unit?.normalize('NFKC') === unit && Number.isFinite(row.value);
    values.set(row.areaCode, valid ? row.value : null);
    years.set(row.yearCode, values);
  }
  return years;
}

/** 県の歳入と交付税は千円、同年人口は人。全年を混ぜず全県が比べられる直近の共通年を使う。 */
export function allocationTaxExercise(
  areaCode: string,
  amounts: readonly Observation[],
  populations: readonly Observation[],
  revenues: readonly Observation[],
  ratios: readonly Observation[],
) {
  const amountByYear = valuesByYear(amounts, '千円');
  const populationByYear = valuesByYear(populations, '人');
  const revenueByYear = valuesByYear(revenues, '千円');
  const ratioByYear = valuesByYear(ratios, '%');

  for (const year of [...amountByYear.keys()].sort().reverse()) {
    const rows = PREFECTURE_AREA_CODES.flatMap((code) => {
      const amount = amountByYear.get(year)?.get(code);
      const population = populationByYear.get(year)?.get(code);
      const revenue = revenueByYear.get(year)?.get(code);
      const ratio = ratioByYear.get(year)?.get(code);
      if (amount == null || amount < 0 || !population || population < 0 || !revenue || revenue < 0 || ratio == null) return [];
      const share = (amount / revenue) * 100;
      // 公表値は小数第2位まで。丸め幅を超えた場合はその年を採用しない
      if (Math.abs(share - ratio) > 0.005 + Number.EPSILON * 100) return [];
      return [{ code, amount, population, revenue, share, perCapita: (amount * 1000) / population }];
    });
    if (rows.length !== PREFECTURE_AREA_CODES.length) continue;
    const own = rows.find((row) => row.code === areaCode);
    if (!own) return null;
    const rank = (key: 'amount' | 'share' | 'perCapita') => 1 + rows.filter((r) => r[key] > own[key]).length;
    // 総額と人口当たりで大小が逆転するペアのうち、総額の差が最も小さい相手を教材にする。
    const peer = rows
      .filter((row) => (row.amount - own.amount) * (row.perCapita - own.perCapita) < 0)
      .sort((a, b) => Math.abs(a.amount - own.amount) - Math.abs(b.amount - own.amount))[0];
    return {
      ...own, year, peer,
      ranks: { amount: rank('amount'), share: rank('share'), perCapita: rank('perCapita') },
    };
  }
  return null;
}

const CITY_METRIC_LABELS: Record<CityFinanceTrendMetricKey, string> = {
  'fiscal-strength-index': '財政力指数',
  'current-balance-ratio-city': '経常収支比率',
  'real-public-debt-service-ratio-city': '実質公債費比率',
  'future-burden-ratio-city': '将来負担比率',
  'real-balance-ratio-city': '実質収支比率',
};

/** 県本体の比率・市区町村の総額比と混同しないよう、団体別の比率を各1件とする。 */
export function cityFinanceSummary(trend: CityFinanceTrendSnapshot) {
  const index = trend.years.length - 1;
  const cities = Object.values(trend.cities);
  const rows = CITY_FINANCE_TREND_METRIC_KEYS.map((key) => {
    const values = cities.flatMap((city) => city.values[key]?.[index] ?? []);
    return {
      key, label: CITY_METRIC_LABELS[key],
      unit: key === 'fiscal-strength-index' ? '' : '%',
      count: values.length, median: cityFinanceMedian(values), national: trend.metrics[key]?.national[index] ?? null,
    };
  });
  return { year: trend.years[index], count: cities.length, rows };
}
