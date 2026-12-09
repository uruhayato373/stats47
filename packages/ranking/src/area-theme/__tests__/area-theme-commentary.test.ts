import { describe, expect, it } from 'vitest';
import { NATIONAL_AREA_CODE } from '@stats47/area/area-code';

import {
  AREA_OVERVIEW_THEME_KEY,
  areaThemeCommentaryKeyPath,
  auditAreaThemeCommentary,
  buildAreaOverviewFacts,
  buildAreaThemeFacts,
  nationalSeriesToValuesInput,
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

describe('テーマのトップ (全国) の解説の事実', () => {
  const rows = [
    { yearCode: '2005100000', yearName: '2005年度', value: 20.1, unit: '％' },
    { yearCode: '2024100000', yearName: '2024年度', value: 29.3, unit: '％' },
  ];

  it('公式の全国の系列を 00000「全国」の値として読み、順位なしで最新と最初の年の値を取る', () => {
    const facts = buildAreaThemeFacts({
      themeKey: 'aging-society',
      themeTitle: '少子高齢化',
      areaCode: NATIONAL_AREA_CODE,
      metrics: [{ label: '高齢化率', values: nationalSeriesToValuesInput('ratio-65-plus', rows) }],
    });
    expect(facts.areaName).toBe('全国');
    expect(facts.metrics[0]).toMatchObject({
      yearCode: '2024100000',
      yearName: '2024年度',
      rank: null,
      rankOrder: null,
      earliest: { yearName: '2005年度' },
    });
    expect(facts.metrics[0].value).toContain('29.3');
  });

  it('全国の解説は app/themes/<テーマ>/commentary.json、県のトップは app/areas/<県>/commentary.json に置く', () => {
    expect(areaThemeCommentaryKeyPath(NATIONAL_AREA_CODE, 'aging-society')).toBe('app/themes/aging-society/commentary.json');
    expect(areaThemeCommentaryKeyPath('13000', AREA_OVERVIEW_THEME_KEY)).toBe('app/areas/13000/commentary.json');
    expect(areaThemeCommentaryKeyPath('13000', 'aging-society')).toBe('app/areas/13000/themes/aging-society/commentary.json');
    expect(() => areaThemeCommentaryKeyPath(NATIONAL_AREA_CODE, AREA_OVERVIEW_THEME_KEY)).toThrow();
  });
});

describe('県のトップの解説の事実', () => {
  it('「特徴」の値を表と同じ書き方にし、順位の向きと県庁所在市の注記を付ける', () => {
    const facts = buildAreaOverviewFacts({
      areaCode: '13000',
      areaName: '東京都',
      areaCount: 47,
      highlights: [
        { rankingKey: 'total-population', label: '人口（総数）', value: 14240000, unit: '人', rank: 1, year: '2025年', isKakei: false, rankDirection: 'desc', valueDisplay: { displayUnit: '万人', conversionFactor: 0.0001, decimalPlaces: 0 } },
        { rankingKey: 'gyoza-spending', label: 'ぎょうざ', value: 4000, unit: '円', rank: 47, year: '2024年', isKakei: true, rankDirection: 'asc' },
      ],
    });
    expect(facts.themeKey).toBe(AREA_OVERVIEW_THEME_KEY);
    expect(facts.metrics[0]).toMatchObject({ value: '1,424万人', rank: 1, areaCount: 47, rankOrder: '大きい順', yearCode: '2025年', earliest: null });
    expect(facts.metrics[1]).toMatchObject({ label: 'ぎょうざ (県庁所在市の値)', rankOrder: '小さい順' });
  });
});
