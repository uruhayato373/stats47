// @vitest-environment node
import { listAllMetrics } from '@stats47/data-configs';
import { describe, expect, it } from 'vitest';

import { resolveLinkCardTitleLayout } from '../../../src/features/ogp/LinkCardOgp';
import { RANKING_LINK_CARD_COPY, resolveRankingLinkCardTitle } from '../../data/ranking-link-card-copy';

describe('ランキングの共有画像の見出し', () => {
  // 1 件でも収まらないと画像生成が落ち、公開の一覧の作り直しが止まって無関係な新しい指標まで 410 のまま残る
  it('有効な都道府県の指標は、すべて画像の見出しの枠に収まる', () => {
    const targets = listAllMetrics().filter((m) => m.isActive && m.entities.includes('prefecture'));
    expect(targets.length).toBeGreaterThan(1000);
    const failures = targets.flatMap((m) => {
      try {
        resolveLinkCardTitleLayout(resolveRankingLinkCardTitle(m.key, m.title));
        return [];
      } catch (error) {
        return [`${m.key}: ${(error as Error).message}`];
      }
    });
    expect(failures).toEqual([]);
  });

  it('短い見出しの無い指標は題名をそのまま使う', () => {
    expect(resolveRankingLinkCardTitle('other', '人口')).toBe('人口');
  });

  it('題名が変わったら、古い短い見出しを使わずに止まる', () => {
    const [key] = Object.keys(RANKING_LINK_CARD_COPY);
    expect(() => resolveRankingLinkCardTitle(key, '別の題名')).toThrow(/review/);
  });
});
