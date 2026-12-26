import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RankingThemeLinks, RankingThemeRail } from '../../RankingSidebar/RankingThemeLinks';
import { RelatedArticlesCard } from '../../RankingSidebar/RelatedArticlesCard';

const read = vi.fn();
vi.mock('@/features/content-navigation/server', () => ({
  readRankingRelatedArticles: (key: string) => read(key),
  readContentRecommendations: async () => [],
}));
vi.mock('@/features/products', () => ({ findKindleProductForBlog: () => undefined, TrackedProductLink: () => null }));

const props = { rankingKey: 'total-population', areaType: 'prefecture' as const };

describe('合う関連記事が無い指標の代わりの行き先', () => {
  beforeEach(() => read.mockResolvedValue([]));

  it('本文の下に積む幅は記事の枠にテーマを出し、右レールには記事の代わりを重ねない', async () => {
    expect((await RelatedArticlesCard({ ...props, placement: 'body' }))?.type).toBe(RankingThemeLinks);
    expect(await RelatedArticlesCard({ ...props, placement: 'rail' })).toBeNull();
  });

  it('テーマを記事の枠に出すときは、右レールのテーマを広い画面だけにする', async () => {
    const rail = await RankingThemeRail(props);
    expect(rail.props.className).toBe('hidden rail:contents');
  });

  it('記事があるときは、右レールのテーマをどの幅でも出す', async () => {
    read.mockResolvedValue([{ id: 'blog:a', key: 'a', kind: 'blog', title: 'a', href: '/blog/a', reason: '' }]);
    expect((await RankingThemeRail(props)).type).toBe(RankingThemeLinks);
  });
});
