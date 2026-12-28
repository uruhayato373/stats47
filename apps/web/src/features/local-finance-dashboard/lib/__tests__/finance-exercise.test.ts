// @vitest-environment node
import { PREFECTURE_AREA_CODES } from '@stats47/area';
import { describe, expect, it } from 'vitest';

import { allocationTaxExercise, cityFinanceSummary } from '../finance-exercise';

const rows = (unit: string, first: number, other: number, yearCode = '2022') =>
  PREFECTURE_AREA_CODES.map((areaCode, i) => ({ areaCode, yearCode, unit, value: i === 0 ? first : other }));
const code = PREFECTURE_AREA_CODES[0];
const amounts = rows('千円', 200, 100);
const populations = rows('人', 100, 10);
const revenues = rows('千円', 2000, 2000);
const ratios = rows('％', 10, 5);

describe('交付税の3通りの比較', () => {
  it('千円から円に換算し、分母ごとに同順位を許し、人口だけ新しい年を混ぜない', () => {
    const newer = [...populations, ...rows('人', 50, 60, '2025')];
    expect(allocationTaxExercise(code, amounts, newer, revenues, ratios)).toMatchObject({
      year: '2022', perCapita: 2000, share: 10, peer: { amount: 100, perCapita: 10000 },
      ranks: { amount: 1, perCapita: PREFECTURE_AREA_CODES.length, share: 1 },
    });
    expect(allocationTaxExercise(PREFECTURE_AREA_CODES[1], amounts, newer, revenues, ratios)?.ranks)
      .toEqual({ amount: 2, perCapita: 1, share: 2 });
  });

  it('交付額0は有効。観測値の重複、分母0、欠測、桁や公表割合の不一致は不採用', () => {
    const zero = allocationTaxExercise(code, rows('千円', 0, 100), populations, revenues, rows('%', 0, 5));
    expect(zero?.perCapita).toBe(0);
    expect(allocationTaxExercise(code, [...amounts, amounts[0]], populations, revenues, ratios)).toBeNull();
    expect(allocationTaxExercise(code, amounts, rows('人', 0, 10), revenues, ratios)).toBeNull();
    expect(allocationTaxExercise(code, amounts, populations, revenues.slice(1), ratios)).toBeNull();
    expect(allocationTaxExercise(code, rows('円', 200, 100), populations, revenues, ratios)).toBeNull();
    expect(allocationTaxExercise(code, amounts, populations, revenues, rows('%', 10.01, 5))).toBeNull();
  });
});

it('自治体の最新年の中央値と件数では、実測0を含め、値のない団体を除く', () => {
  const key = 'future-burden-ratio-city';
  const summary = cityFinanceSummary({
    schemaVersion: 1, prefectureCode: code, years: [2023, 2024],
    metrics: { [key]: { unit: '％', national: [30, 40], types: {} } },
    cities: {
      a: { type: null, values: { [key]: [10, 0] } },
      b: { type: null, values: { [key]: [10, 20] } },
      c: { type: null, values: { [key]: [90, null] } },
      d: { type: null, values: {} },
    },
  });
  expect(summary.count).toBe(4);
  expect(summary.year).toBe(2024);
  expect(summary.rows.find((r) => r.key === key)).toMatchObject({ count: 2, median: 10, national: 40 });
  expect(summary.rows.find((r) => r.key === 'fiscal-strength-index')).toMatchObject({ count: 0, median: null });
});
