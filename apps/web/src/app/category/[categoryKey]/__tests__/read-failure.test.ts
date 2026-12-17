// @vitest-environment node
import { err, ok } from '@stats47/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import CategoryPage from '../page';

const { findCategoryByKey, readRankingItemsByCategory } = vi.hoisted(() => ({
  findCategoryByKey: vi.fn(),
  readRankingItemsByCategory: vi.fn(),
}));

vi.mock('@/features/category/server', () => ({ findCategoryByKey }));
vi.mock('@/features/ranking/server', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readRankingItemsByCategory,
}));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

const props = { params: Promise.resolve({ categoryKey: 'economy' }) };

/** ISR は描画結果を保存するので、取得の失敗を 0 件 (404) にしない (PUBLIC-READ-FAILURE-01) */
describe('カテゴリの一覧の取得の失敗と 404 の区別', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    findCategoryByKey.mockResolvedValue(ok({ categoryKey: 'economy', categoryName: '経済' }));
  });

  it('一覧の取得の失敗は 404 にせず投げる', async () => {
    readRankingItemsByCategory.mockResolvedValue(err(new Error('R2 timeout')));
    await expect(CategoryPage(props)).rejects.toThrow('R2 timeout');
  });

  it('掲載が 0 件のカテゴリは 404 のまま', async () => {
    readRankingItemsByCategory.mockResolvedValue(ok([]));
    await expect(CategoryPage(props)).rejects.toThrow('NOT_FOUND');
  });

  it('未知のカテゴリは 404 のまま', async () => {
    findCategoryByKey.mockResolvedValue(ok(null));
    readRankingItemsByCategory.mockResolvedValue(ok([]));
    await expect(CategoryPage(props)).rejects.toThrow('NOT_FOUND');
  });
});
