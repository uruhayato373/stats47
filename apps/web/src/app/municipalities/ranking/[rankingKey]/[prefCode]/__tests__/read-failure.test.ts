// @vitest-environment node
import { MUNICIPALITY_PREFECTURE_RANKING_KEYS } from '@stats47/data-configs/geo-scope';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MunicipalityPrefectureRankingPage, { generateMetadata } from '../page';

const { readMunicipalityRanking } = vi.hoisted(() => ({ readMunicipalityRanking: vi.fn() }));

vi.mock('@/features/municipalities/server', () => ({
  readMunicipalityRanking,
  getComparableMunicipalityCodes: () => new Set<string>(),
  getSpecialWardCodes: () => new Set<string>(),
  MunicipalityRankingMapSection: () => null,
}));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

const rankingKey = [...MUNICIPALITY_PREFECTURE_RANKING_KEYS][0]!;
const propsOf = (key: string, prefCode: string) => ({
  params: Promise.resolve({ rankingKey: key, prefCode }),
});

/** ISR は描いた結果を 24 時間保存するので、読み取りの失敗を 404 にしない (CF-CPU-FOLLOWUP-01・2026-06-22 の notFound 固着) */
describe('県別の市区町村ランキングの読み取り失敗と 404 の区別', () => {
  beforeEach(() => {
    readMunicipalityRanking.mockReset();
  });

  it('R2 の読み取りが例外になったら、404 にせずそのまま投げる', async () => {
    readMunicipalityRanking.mockRejectedValue(new Error('R2 timeout'));
    await expect(MunicipalityPrefectureRankingPage(propsOf(rankingKey, '23000'))).rejects.toThrow('R2 timeout');
    await expect(generateMetadata(propsOf(rankingKey, '23000'))).rejects.toThrow('R2 timeout');
  });

  it.each([
    ['item', { item: null, values: { values: [] } }],
    ['values', { item: {}, values: null }],
  ])('公開中の指標の %s が無いときも 404 にせず投げる', async (_name, loaded) => {
    readMunicipalityRanking.mockResolvedValue(loaded);
    await expect(MunicipalityPrefectureRankingPage(propsOf(rankingKey, '23000'))).rejects.toThrow(
      '配信値を読めませんでした'
    );
  });

  it('値は読めたが県内の自治体が下限に満たない県は 404', async () => {
    readMunicipalityRanking.mockResolvedValue({ item: {}, values: { values: [] } });
    await expect(MunicipalityPrefectureRankingPage(propsOf(rankingKey, '23000'))).rejects.toThrow('NOT_FOUND');
  });

  it.each([
    ['存在しない指標', 'no-such-metric', '23000'],
    ['存在しない県コード', rankingKey, '99000'],
  ])('%sは R2 を読まずに 404', async (_name, key, prefCode) => {
    await expect(MunicipalityPrefectureRankingPage(propsOf(key, prefCode))).rejects.toThrow('NOT_FOUND');
    expect(readMunicipalityRanking).not.toHaveBeenCalled();
  });
});
