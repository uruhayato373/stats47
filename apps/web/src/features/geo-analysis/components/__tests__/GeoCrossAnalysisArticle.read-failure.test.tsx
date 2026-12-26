// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loadGeoAnalysisBundle } from '../../lib/load-geo-analysis-snapshot';
import { GeoCrossAnalysisArticle } from '../GeoCrossAnalysisArticle';

const { isGeoAnalysisPublished } = vi.hoisted(() => ({ isGeoAnalysisPublished: vi.fn() }));

vi.mock('@stats47/data-configs/geo', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  isGeoAnalysisPublished,
}));
vi.mock('../../lib/load-geo-analysis-snapshot', () => ({ loadGeoAnalysisBundle: vi.fn() }));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

/** 公開中の分析の読み取り失敗を 404 にすると、検索エンジンに「消えたページ」と伝わり、その 404 が保存される */
describe('地域分析の記事のデータが読めないとき', () => {
  beforeEach(() => vi.mocked(loadGeoAnalysisBundle).mockResolvedValue(null));

  it('公開中の分析は 404 にせず投げる', async () => {
    isGeoAnalysisPublished.mockReturnValue(true);
    await expect(GeoCrossAnalysisArticle({ slug: 'population-flood-risk' })).rejects.toThrow('population-flood-risk');
  });

  it('まだ公開していない分析は 404 のまま', async () => {
    isGeoAnalysisPublished.mockReturnValue(false);
    await expect(GeoCrossAnalysisArticle({ slug: 'population-flood-risk' })).rejects.toThrow('NOT_FOUND');
  });
});
