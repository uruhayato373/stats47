import { describe, expect, it } from 'vitest';
import { NATIONAL_AREA_CODE } from '@stats47/area/area-code';

import {
  AREA_OVERVIEW_THEME_KEY,
  areaThemeChapterPlans,
  areaThemeCommentaryKeyPath,
  auditAreaThemeCommentary,
  buildAreaOverviewFacts,
  buildAreaThemeChapterFacts,
  buildAreaThemeFacts,
  nationalSeriesToValuesInput,
  parseAreaThemeCommentary,
  withoutBlockedChapters,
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

describe('章の解説', () => {
  const catalog = {
    metrics: [
      { rankingKey: 'waste-total', shortLabel: 'ごみ排出量' },
      { rankingKey: 'recycling-rate', shortLabel: 'リサイクル率' },
      { rankingKey: 'landfill', shortLabel: '最終処分量' },
    ],
    metricGroups: [
      { key: 'g1', rankingKeys: ['waste-total'] },
      { key: 'g2', rankingKeys: ['recycling-rate'] },
      { key: 'g3', rankingKeys: ['landfill'] },
    ],
    sections: [
      { key: 'waste', title: 'ごみはどれくらい出ているか', metricGroupKeys: ['g1', 'g2'] },
      { key: 'final', title: '埋め立てはどう変わったか', metricGroupKeys: ['g3'] },
      { key: 'embedded-only', title: '図だけの章', metricGroupKeys: [] },
    ],
  };
  const series = (key: string, unit: string, own: Array<[string, number]>, rank: number) =>
    values(key, own.flatMap(([year, value]): Array<[string, string, number, number]> => [
      [year, '13000', value, rank],
      [year, '05000', rank === 1 ? value / 2 : value * 2, rank === 1 ? 47 : 1],
    ]), unit);
  const sources = new Map([
    ['waste-total', { values: series('waste-total', 'トン', [['1999', 5100], ['2005', 5300], ['2023', 4000]], 1), text: ['家庭と事業所の合計'] }],
    ['recycling-rate', { values: series('recycling-rate', '％', [['1999', 15.3], ['2023', 24.9]], 3), text: [] }],
    ['landfill', { values: series('landfill', 'トン', [['1999', 960], ['2023', 185]], 4), text: [] }],
  ]);
  const chapters = buildAreaThemeChapterFacts({ areaCode: '13000', plans: areaThemeChapterPlans(catalog), sources });
  const facts = {
    ...buildAreaThemeFacts({
      themeKey: 'waste-recycling',
      themeTitle: 'ごみ・リサイクル',
      areaCode: '13000',
      metrics: [{ label: 'ごみ排出量', values: sources.get('waste-total')!.values }],
    }),
    chapters,
  };
  const waste = {
    key: 'waste',
    body: '排出量は全国で最も大きい一方、リサイクル率も高い方に入っています。排出量は最も大きかった2005年の5,300トンから下がり、2023年が最も小さい年です。',
    basedOn: [{ rankingKey: 'waste-total', yearCode: '2023' }, { rankingKey: 'recycling-rate', yearCode: '2023' }],
  };
  const final = {
    key: 'final',
    body: '埋め立てに回る量は1999年が最も大きく、最新の2023年は185トンまで減っています。件数ではなく重さで数えているので、中身の種類の違いは読み取れません。',
    basedOn: [{ rankingKey: 'landfill', yearCode: '2023' }],
  };
  const content = (list: unknown[]): AreaThemeCommentary =>
    ({
      schemaVersion: 1,
      themeKey: 'waste-recycling',
      areaCode: '13000',
      basedOn: [{ rankingKey: 'waste-total', yearCode: '2023' }],
      summary: '東京都の2023年のごみ排出量は4,000トンで、全国1位です。1999年は5,100トンでした。'.repeat(4),
      faq: [1, 2, 3].map(() => ({ question: '東京都のごみは？', answer: '2023年の東京都のごみ排出量は4,000トンで、全国1位です。' })),
      chapters: list,
    }) as AreaThemeCommentary;
  const audit = (list: unknown[]) => auditAreaThemeCommentary(content(list), facts).chapterBlockers;

  it('カードに並ぶ指標だけを章の事実にし、指標の無い章は作らない', () => {
    expect(chapters.map((chapter) => [chapter.key, chapter.metrics.map((m) => m.rankingKey)])).toEqual([
      ['waste', ['waste-total', 'recycling-rate']],
      ['final', ['landfill']],
    ]);
  });

  it('推移の向きと、最も大きい年・小さい年を持つ (最初と最後だけでは途中の山を読めない)', () => {
    expect(chapters[0].metrics[0].trend).toMatchObject({ change: '減った', highest: { yearName: '2005年' }, lowest: { yearName: '2023年' } });
  });

  it('章の無い既存の解説も、正しい章の解説も通る', () => {
    const { chapters: _none, ...withoutChapters } = content([]);
    expect(parseAreaThemeCommentary(withoutChapters)).toEqual(withoutChapters);
    expect(auditAreaThemeCommentary(withoutChapters, facts)).toMatchObject({ blockers: [], chapterBlockers: {} });
    expect(audit([waste, final])).toEqual({});
  });

  it.each([
    ['カタログに無い章', { ...waste, key: 'no-such' }, 'カタログに無い章'],
    ['計算した数', { ...waste, body: waste.body.replace('5,300', '1,300') }, '根拠の無い数「1,300」'],
    ['ほかの章の数', { ...waste, body: `${waste.body}埋立は185トンです。` }, '根拠の無い数「185」'],
    ['根拠に挙げていない指標の数', { ...waste, basedOn: [waste.basedOn[0]], body: `${waste.body}率は24.9%です。` }, '根拠の無い数「24.9」'],
    ['値や年と偶然一致する順位', { ...waste, body: `${waste.body}全国で15位です。` }, '事実に無い順位「15位」'],
    ['順位の列挙', { ...waste, body: '排出量は1位、リサイクル率は3位で、排出量の1位はリサイクル率の3位より上の位置です。どちらも全国の中では値が大きい方にあります。' }, '順位が 4 つある'],
    ['短すぎる文', { ...waste, body: '排出量は減っています。' }, '字の外'],
    ['長すぎる文', { ...waste, body: `${'排出量は最も大きかった年から下がっていて、'.repeat(12)}今が最小です。` }, '字の外'],
    ['原因の断定', { ...waste, body: `${waste.body}分別の影響です。` }, '原因を述べる表現「影響」'],
    ['推測', { ...waste, body: `${waste.body}今後も減るだろう。` }, '推測の表現「だろう」'],
    ['ほかの県の名前', { ...waste, body: `${waste.body}秋田県より多い量です。` }, 'ほかの県の名前「秋田県」'],
    ['書いたときの年が配信値と違う', { ...waste, basedOn: [{ rankingKey: 'waste-total', yearCode: '2022' }] }, '書き直しが要る'],
    ['summary の写し', { ...waste, body: '東京都の2023年のごみ排出量は4,000トンで、全国1位です。排出量とリサイクル率はどちらも全国の中で値が大きい方に位置しています。' }, 'summary と同じ内容'],
  ])('%s は、その章だけを止める', (_label, broken, message) => {
    const blockers = audit([broken, final]);
    expect(blockers[broken.key].join('\n')).toContain(message);
    expect(blockers.final).toBeUndefined();
  });

  it('章どうしの繰り返しと、同じ章の 2 つ目を止める', () => {
    const copied = { ...final, body: waste.body };
    expect(audit([waste, copied]).final.join()).toContain('章 waste と同じ内容');
    expect(audit([waste, waste]).waste.join()).toContain('2 つある');
  });

  it('「1人あたり」「2つとも」は根拠の要る数として数えない', () => {
    expect(audit([{ ...waste, body: `${waste.body}2つとも総量で、1人あたりの値ではありません。` }])).toEqual({});
  });

  it('止めた章だけを外し、残る章が無ければ chapters ごと外す', () => {
    expect(withoutBlockedChapters(content([waste, final]), { waste: ['x'] }).chapters).toEqual([final]);
    expect(withoutBlockedChapters(content([waste]), { waste: ['x'] })).not.toHaveProperty('chapters');
  });

  it('章の形が違う JSON は例外にする', () => {
    expect(() => parseAreaThemeCommentary(content([{ key: 'waste', body: 1, basedOn: [] }]))).toThrow();
  });
});
