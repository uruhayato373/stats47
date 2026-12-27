/**
 * 地方財政の地域別実習を、配信と同じ配置のローカルファイルで全件検査する。
 * npx tsx apps/web/scripts/audit-local-finance-exercises.ts <app/ を含むディレクトリ>
 * 入力は交付税、歳入、人口、歳入比の values.json と、各県の local-finance-trend.json。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { PREFECTURE_AREA_CODES, buildMunicipalityEntityPolicy, listPublishableMunicipalities } from '@stats47/area';
import { hrefFor } from '@stats47/data-configs/content/href';
import { statsR2Key } from '@stats47/r2-storage/keys';
import {
  CITY_FINANCE_TREND_METRIC_KEYS,
  CITY_FINANCE_TREND_YEARS,
  cityFinanceMedian,
  cityFinanceTrendKeyPath,
  type CityFinanceTrendSnapshot,
} from '@stats47/ranking';

import { allocationTaxExercise, cityFinanceSummary } from '../src/features/local-finance-dashboard/lib/finance-exercise';

import type { StatsValuesPayload } from '@stats47/stats-r2/types';

const root = process.argv[2];
assert(root, '配信ファイルのルートが必要です');
const read = (key: string) => JSON.parse(readFileSync(join(root, key), 'utf8'));
function rows(key: string) {
  const data: StatsValuesPayload = read(statsR2Key(key, 'prefecture'));
  assert.equal(data.metricKey, key);
  assert.equal(data.entityKind, 'prefecture');
  return data.rows;
}

const amount = rows('local-allocation-tax-prefecture');
const population = rows('total-population');
const revenue = rows('total-revenue-prefecture');
const ratio = rows('local-allocation-tax-ratio-pref-finance');
const cities = listPublishableMunicipalities(buildMunicipalityEntityPolicy());
const urls = new Set<string>();
const comparisons = PREFECTURE_AREA_CODES.map((areaCode) => {
  const exercise = allocationTaxExercise(areaCode, amount, population, revenue, ratio);
  assert(exercise, `共通年度の3種類の順位を求められません: ${areaCode}`);
  if (exercise.peer) {
    const peer = exercise.peer;
    assert((exercise.amount - peer.amount) * (exercise.perCapita - peer.perCapita) < 0, areaCode);
  }
  const trend: CityFinanceTrendSnapshot = read(cityFinanceTrendKeyPath(areaCode));
  assert.equal(trend.prefectureCode, areaCode);
  assert.deepEqual(trend.years, CITY_FINANCE_TREND_YEARS);
  const codes = cities.filter((city) => city.prefectureCode === areaCode).map((city) => city.code);
  assert.deepEqual(Object.keys(trend.cities).sort(), codes.sort(), `団体の過不足: ${areaCode}`);
  const themeSlug = 'local-finance';
  urls.add(hrefFor('area-theme', { areaCode, themeSlug }));
  for (const cityCode of codes) urls.add(hrefFor('city-theme', { areaCode, cityCode, themeSlug }));
  return { trend, exercise, summary: cityFinanceSummary(trend) };
});

assert.equal(urls.size, cities.length + PREFECTURE_AREA_CODES.length);
const years = new Set(comparisons.map(({ exercise }) => exercise.year));
assert.equal(years.size, 1);
const summary = CITY_FINANCE_TREND_METRIC_KEYS.map((key) => {
  const values = comparisons.flatMap(({ trend }) =>
    Object.values(trend.cities).flatMap((city) => city.values[key]?.at(-1) ?? []),
  );
  assert(values.length && values.every(Number.isFinite), key);
  const median = cityFinanceMedian(values);
  let count = 0;
  for (const { summary, trend } of comparisons) {
    const row = summary.rows.find((r) => r.key === key);
    assert(row);
    count += row.count;
    assert.equal(row.national, median, `${trend.prefectureCode} ${key} 全国中央値`);
    assert.equal(row.median == null, row.count === 0);
  }
  assert.equal(count, values.length);
  return { key, count, missing: cities.length - count, median };
});

const leaders = (['amount', 'perCapita', 'share'] as const).map((metric) => {
  const ranked = comparisons.map(({ exercise }) => exercise).sort((a, b) => b[metric] - a[metric]);
  for (const row of ranked) {
    assert.equal(row.ranks[metric], ranked.findIndex((r) => r[metric] === row[metric]) + 1);
  }
  return { metric, areaCode: ranked[0].code };
});
console.log(JSON.stringify({
  prefectures: comparisons.length, municipalities: cities.length, distinctUrls: urls.size,
  inversionExamples: comparisons.filter(({ exercise }) => exercise.peer).length,
  allocationYear: [...years][0], leaders, cityYear: CITY_FINANCE_TREND_YEARS.at(-1), summary,
}, null, 2));
