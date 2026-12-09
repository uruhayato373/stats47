import { describe, expect, it } from 'vitest';

import {
  auditAreaThemeCommentary,
  buildAreaThemeFacts,
  type AreaThemeCommentary,
  type AreaThemeValuesInput,
} from '../area-theme-commentary';

function values(rankingKey: string, rows: Array<[string, string, number, number]>, unit = '％'): AreaThemeValuesInput {
  const byYear = new Map<string, AreaThemeValuesInput['partitions'][number]>();
  for (const [yearCode, areaCode, value, rank] of rows) {
    const partition = byYear.get(yearCode) ?? { yearCode, values: [] };
    partition.values.push({ areaCode, areaName: areaCode === '13000' ? '東京都' : '秋田県', yearName: `${yearCode}年`, value, unit, rank });
    byYear.set(yearCode, partition);
  }
  return { rankingKey, partitions: [...byYear.values()] };
}

const aging = values('ratio-65-plus', [
  ['2025', '13000', 22.82, 47],
  ['2025', '05000', 39.5, 1],
  ['2005', '13000', 18.3, 47],
  ['2005', '05000', 26.9, 1],
]);

describe('都道府県×テーマの解説の事実', () => {
  it('最新の年の値・順位と、最初の年の値を取り、1位の値の大小から順位の向きを決める', () => {
    const facts = buildAreaThemeFacts({ themeKey: 'aging-society', themeTitle: '高齢社会', areaCode: '13000', metrics: [{ label: '高齢化率', values: aging }] });
    expect(facts.areaName).toBe('東京都');
    expect(facts.metrics[0]).toMatchObject({ yearCode: '2025', rank: 47, rankOrder: '大きい順', earliest: { yearName: '2005年' } });
  });

  it('その県の値が無い指標は事実に入れない', () => {
    const facts = buildAreaThemeFacts({ themeKey: 'x', themeTitle: 'x', areaCode: '23000', metrics: [{ label: '高齢化率', values: aging }] });
    expect(facts.metrics).toHaveLength(0);
  });
});

describe('都道府県×テーマの解説の監査', () => {
  const facts = buildAreaThemeFacts({ themeKey: 'aging-society', themeTitle: '高齢社会', areaCode: '13000', metrics: [{ label: '高齢化率', values: aging }] });
  const base: AreaThemeCommentary = {
    schemaVersion: 1,
    themeKey: 'aging-society',
    areaCode: '13000',
    basedOn: [{ rankingKey: 'ratio-65-plus', yearCode: '2025' }],
    summary: '東京都の高齢化率は2025年に22.82%で、47都道府県中47位です。2005年の18.3%から上がっています。'.repeat(3),
    faq: [1, 2, 3].map(() => ({ question: '東京都の高齢化率は全国で何位ですか？', answer: '2025年の東京都の高齢化率は22.82%で、47都道府県中47位です。' })),
  };

  it('事実の数だけで書いた本文は通る', () => {
    expect(auditAreaThemeCommentary(base, facts).blockers).toEqual([]);
  });

  it('自分で計算した差 (4.52) は根拠の無い数として止める', () => {
    const content = { ...base, summary: `${base.summary}2005年より4.52ポイント上がりました。` };
    expect(auditAreaThemeCommentary(content, facts).blockers.join()).toContain('根拠の無い数「4.52」');
  });

  it('配信値の年が書いたときと違えば書き直しを求める', () => {
    const content = { ...base, basedOn: [{ rankingKey: 'ratio-65-plus', yearCode: '2024' }] };
    expect(auditAreaThemeCommentary(content, facts).blockers.join()).toContain('書き直しが要る');
  });
});
