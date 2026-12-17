// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import BlogPostPage, { generateMetadata } from '../page';

const { findArticleBySlug, getArticle } = vi.hoisted(() => ({
  findArticleBySlug: vi.fn(),
  getArticle: vi.fn(),
}));

vi.mock('@/features/blog/server', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  findArticleBySlug,
  articleService: { getArticle },
}));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

const props = { params: Promise.resolve({ slug: 'known-article' }) };

/** 取得の失敗を 404 にすると、その 404 がキャッシュに残る (PUBLIC-READ-FAILURE-01) */
describe('ブログ記事の取得の失敗と 404 の区別', () => {
  beforeEach(() => vi.resetAllMocks());

  it('取得の失敗は 404 にせず投げる', async () => {
    getArticle.mockRejectedValue(new Error('R2 timeout'));
    await expect(BlogPostPage(props)).rejects.toThrow('R2 timeout');
  });

  it('索引に無い slug は 404 のまま', async () => {
    getArticle.mockResolvedValue(null);
    await expect(BlogPostPage(props)).rejects.toThrow('NOT_FOUND');
  });

  it('メタデータも、取得の失敗を「見つかりません」にしない', async () => {
    findArticleBySlug.mockRejectedValue(new Error('R2 timeout'));
    await expect(generateMetadata(props)).rejects.toThrow('R2 timeout');
  });
});
