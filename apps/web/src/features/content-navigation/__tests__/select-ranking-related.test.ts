import { contentTagIds } from '@stats47/data-configs/content';
import { describe, expect, it } from 'vitest';

import { metricNameInTitle, selectRankingRelated } from '../select-ranking-related';

import type { ContentRecommendation } from '@stats47/data-configs/content/navigation';

const many = (key: string, count: number) => [key, ...Array.from({ length: count - 1 }, (_, i) => `other-${i}`)];
const article = (slug: string, title: string, rankingKeys: string[], tags: string[] = []): ContentRecommendation => ({
  id: `blog:${slug}`, kind: 'blog', key: slug, title, href: `/blog/${slug}`, published: true,
  rankingKeys, tagIds: contentTagIds(tags), relation: 'explains', reason: '',
});

const KEY = 'potato-consumption-quantity';
const select = (candidates: ContentRecommendation[], editorialIds: string[] = []) => selectRankingRelated({
  rankingKey: KEY, rankingTitle: 'じゃがいも消費量', editorialIds: new Set(editorialIds), candidates, limit: 3,
}).map((item) => item.key);

describe('ランキングの関連記事', () => {
  it('品目が題に出ない県の紹介は出さない (指標の 1 つに数えているだけの記事は読み物にならない)', () => {
    const profile = article('akita-food-culture', '秋田の食卓、日本一は日本酒だけ?', many(KEY, 22), ['秋田県']);
    expect(select([profile])).toEqual([]);
  });

  it('品目が題に出る県の紹介は残す。県のタグが短い名前でも県の紹介とみなす', () => {
    const named = article('gifu-food-culture', '岐阜の食卓｜じゃがいもは上位に入るか?', many(KEY, 19), ['岐阜県']);
    const tokyo = article('tokyo-food-culture', '東京はトマトが首位', many(KEY, 30), ['東京']);
    expect(select([named, tokyo])).toEqual(['gifu-food-culture']);
  });

  it('県をまたぐ比較と、指標の少ない記事は、指標が題に出なくても残す', () => {
    const comparison = article('fresh-seafood-east-west-boundary', '魚の東西の境目は1本ではない', many(KEY, 18), ['東西差']);
    const focused = article('curry', 'カレーの材料はどこで多く買う?', many(KEY, 3), ['秋田県']);
    expect(select([comparison, focused])).toEqual(['fresh-seafood-east-west-boundary', 'curry']);
  });

  it('制作手順の記事は出さない。編集者が明示して結んだ記事は条件を当てない', () => {
    const tutorial = article('cc-estat-02', '統計表ID探しをAIに任せる', [KEY], ['ClaudeCode']);
    expect(select([tutorial])).toEqual([]);
    expect(select([tutorial], ['blog:cc-estat-02'])).toEqual(['cc-estat-02']);
  });

  it('指標を主題にした記事を、指標の少ない比較記事より先に出す', () => {
    const vs = article(`${KEY}-vs-height`, '身長との関係', [KEY, 'height']);
    const others = ['a', 'b'].map((slug) => article(slug, slug, [KEY]));
    const own = article(`${KEY}-prefecture-gap`, 'じゃがいも消費の県差', many(KEY, 5));
    expect(select([...others, vs, own])).toEqual([own.key, 'a', 'b']);
  });

  it('指標の題から記事の題に現れる呼び方を取る', () => {
    expect(metricNameInTitle('じゃがいも消費量')).toBe('じゃがいも');
    expect(metricNameInTitle('かき(貝)消費支出額')).toBe('かき');
  });
});
