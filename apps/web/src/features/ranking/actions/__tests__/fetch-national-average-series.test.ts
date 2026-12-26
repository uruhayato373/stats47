// @vitest-environment node
import {
  readAllYearsNormalizedRankingValuesFromR2,
  readAllYearsRankingValuesFromR2,
  readRankingItemFromR2,
} from '@stats47/ranking/server';
import { err, isOk, ok } from '@stats47/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@stats47/ranking/server');

import { fetchNationalAverageSeriesAction } from '../fetch-national-average-series';

const failure = err(new Error('R2 timeout'));
const seriesItem = ok({ calculation: { normalizationOptions: [{ type: 'series', metric: 'accident-per-km', label: '1kmあたり' }] } });

describe('fetchNationalAverageSeriesAction', () => {
  beforeEach(() => vi.resetAllMocks());

  it('計算値のスナップショットが無い (空) ときは空の系列、読めなかったときは失敗を返す', async () => {
    const read = vi.mocked(readAllYearsNormalizedRankingValuesFromR2);
    read.mockResolvedValueOnce(ok([]));
    expect(await fetchNationalAverageSeriesAction('k', 'prefecture', 'per_population')).toEqual(ok([]));
    read.mockResolvedValueOnce(failure);
    expect(isOk(await fetchNationalAverageSeriesAction('k', 'prefecture', 'per_population'))).toBe(false);
  });

  it('別の指標の系列は、指標の定義と値のどちらの読み取り失敗も失敗で返す', async () => {
    const readItem = vi.mocked(readRankingItemFromR2);
    readItem.mockResolvedValueOnce(failure);
    expect(isOk(await fetchNationalAverageSeriesAction('k', 'prefecture', 'accident-per-km'))).toBe(false);

    readItem.mockResolvedValueOnce(seriesItem as never);
    vi.mocked(readAllYearsRankingValuesFromR2).mockResolvedValueOnce(failure);
    expect(isOk(await fetchNationalAverageSeriesAction('k', 'prefecture', 'accident-per-km'))).toBe(false);
    expect(readAllYearsRankingValuesFromR2).toHaveBeenCalledWith('accident-per-km', 'prefecture');
  });
});
