import { PREFECTURE_AREA_CODES } from '@stats47/area';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CityFinanceExercise } from '@/features/municipalities';

import { AllocationTaxExercise, CityFinanceSummary } from '../FinanceExercises';

import type { CityFinanceTrendSnapshot } from '@stats47/ranking';

const { readStatsValues, readCityFinanceTrend } = vi.hoisted(() => ({
  readStatsValues: vi.fn(),
  readCityFinanceTrend: vi.fn(),
}));
vi.mock('@stats47/stats-r2/readers', () => ({ readStatsValues }));
vi.mock('@/features/municipalities/server', () => ({ readCityFinanceTrend }));

const areaCode = '13000';
const trend: CityFinanceTrendSnapshot = {
  schemaVersion: 1,
  prefectureCode: areaCode,
  years: [2024],
  cities: {
    '13101': { type: null, values: { 'current-balance-ratio-city': [83.3] } },
    '13102': { type: null, values: { 'current-balance-ratio-city': [89.1], 'future-burden-ratio-city': [0] } },
  },
  metrics: {
    'current-balance-ratio-city': { unit: '％', national: [91.5], types: {} },
    'future-burden-ratio-city': { unit: '％', national: [35.5], types: {} },
  },
};

describe('地方財政の地域別演習', () => {
  it('都本体の交付額0と市区町村への交付を区別し、地域を保って第7講へ移る', async () => {
    const rows = (unit: string, value: number) => ({
      rows: PREFECTURE_AREA_CODES.map((code) => ({ areaCode: code, yearCode: '2022', value, unit })),
    });
    readStatsValues.mockResolvedValueOnce(rows('千円', 0)).mockResolvedValueOnce(rows('人', 50))
      .mockResolvedValueOnce(rows('千円', 500)).mockResolvedValueOnce(rows('％', 0));
    render(await AllocationTaxExercise({ areaCode }));
    expect(screen.getByText(/東京都の交付税が0円/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /第7講/ })).toHaveAttribute('href', '/themes/local-finance/guide?pref=13000#lesson-7');
  });

  it('指標別の有効団体数と中央値を県本体と区別し、市区町村を比較できる', async () => {
    readCityFinanceTrend.mockResolvedValueOnce(trend);
    render(await CityFinanceSummary({ areaCode }));
    expect(screen.getByText('86.2%')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('1団体')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /市区町村を比較/ })).toHaveAttribute('href', '/areas/13000/local-finance/cities');
  });

  it('特別区の未収録、比率の差、決算カードの読み方へ進むリンクを表示する', () => {
    render(<CityFinanceExercise areaCode={areaCode} cityCode="13101" cityName="千代田区" specialWard trend={trend} />);
    expect(screen.getByText(/8.2ポイント低い/)).toBeInTheDocument();
    expect(screen.getByText(/特別区の財政力指数/)).toBeInTheDocument();
    expect(screen.getByText(/将来負担比率に数値がありません/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /第24講/ })).toHaveAttribute('href', '/themes/local-finance/guide?pref=13000#lesson-24');
  });
});
