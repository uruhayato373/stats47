// @vitest-environment node
import { err, ok } from '@stats47/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loadRankingPageModel } from '../load-ranking-page-model';

const { findItem, readValues } = vi.hoisted(() => ({ findItem: vi.fn(), readValues: vi.fn() }));

vi.mock('../../lib/cached-ranking-item', () => ({ cachedFindRankingItem: findItem }));
vi.mock('@stats47/ai-content/server', () => ({ readRankingAiContentFromR2: async () => null }));
vi.mock('@stats47/ranking/server', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readAllYearsRankingValuesWithReferencesFromR2: readValues,
}));

const ITEM = {
  rankingKey: 'sample-ranking',
  areaType: 'prefecture',
  title: '見本',
  rankingName: '見本',
  unit: '人',
  availableYears: [{ yearCode: '2024', yearName: '2024年' }],
  latestYear: { yearCode: '2024', yearName: '2024年' },
};
const row = (yearCode: string) => ({
  rankingKey: 'sample-ranking',
  areaType: 'prefecture',
  areaCode: '13000',
  areaName: '東京都',
  yearCode,
  yearName: `${yearCode}年`,
  value: 10,
  unit: '人',
  rank: 1,
});

/** ISR が空の表を保存しないよう、配信の欠落は投げ、一部の欠測と未知のキーは投げない (PUBLIC-READ-FAILURE-01) */
describe('loadRankingPageModel の取得の失敗の扱い', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    findItem.mockResolvedValue(ok(ITEM));
  });

  it('値の取得の失敗を投げる', async () => {
    readValues.mockResolvedValue(err(new Error('R2 timeout')));
    await expect(loadRankingPageModel('sample-ranking')).rejects.toThrow('R2 timeout');
  });

  it('公表年の行が 1 つも無いときは投げる (値のファイルが無い・その年だけ無い)', async () => {
    readValues.mockResolvedValue(ok({ values: [], referenceValues: [] }));
    await expect(loadRankingPageModel('sample-ranking')).rejects.toThrow('sample-ranking (2024)');

    readValues.mockResolvedValue(ok({ values: [row('2023')], referenceValues: [] }));
    await expect(loadRankingPageModel('sample-ranking')).rejects.toThrow('sample-ranking (2024)');
  });

  it('一部の県だけ欠けた年は、そのまま描く', async () => {
    readValues.mockResolvedValue(ok({ values: [row('2024')], referenceValues: [] }));
    const model = await loadRankingPageModel('sample-ranking');
    expect(model?.rankingValues).toHaveLength(1);
  });

  it('未知のキーは null (404)', async () => {
    findItem.mockResolvedValue(ok(null));
    expect(await loadRankingPageModel('unknown')).toBeNull();
  });
});
