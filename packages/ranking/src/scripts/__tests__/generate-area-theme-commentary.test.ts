import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { THEME_CATALOGS } from '@stats47/data-configs/theme-catalog';
import { describe, expect, it } from 'vitest';

import { buildOverviewFactsFromDatabook, decideAreaThemeCommentary, themeCommentaryMetrics } from '../generate-area-theme-commentary';

import type { ThemeCatalog } from '@stats47/data-configs/theme-catalog';

const VALUES = {
  rankingKey: 'manufacturing-shipment-amount',
  partitions: [
    {
      yearCode: '2024',
      values: [
        { areaCode: '23000', areaName: '愛知県', yearName: '2024年', value: 59314388, unit: '百万円', rank: 1 },
        { areaCode: '27000', areaName: '大阪府', yearName: '2024年', value: 19804868, unit: '百万円', rank: 2 },
      ],
    },
  ],
};

const SUMMARY = `愛知県の製造品出荷額等は全国1位です。${'自動車を中心に製造業の集積が厚く、出荷額は他県を大きく上回っています。'.repeat(4)}`;
const ANSWER = '愛知県の製造品出荷額等は全国1位で、自動車を中心とする製造業の集積が出荷額を押し上げています。';

function content(yearCode: string) {
  return {
    schemaVersion: 1,
    themeKey: 'manufacturing',
    areaCode: '23000',
    basedOn: [{ rankingKey: 'manufacturing-shipment-amount', yearCode }],
    summary: SUMMARY,
    faq: [1, 2, 3].map(() => ({ question: '愛知県の製造業の規模は？', answer: ANSWER })),
  };
}

function decide(raw: unknown) {
  return decideAreaThemeCommentary({
    raw,
    themeKey: 'manufacturing',
    areaCode: '23000',
    themeTitle: '製造業',
    metrics: [{ label: '出荷額', values: VALUES }],
    metricText: [],
  });
}

describe('decideAreaThemeCommentary', () => {
  it('書いたときの年と配信値の年が一致し数の根拠があれば公開する', () => {
    const decision = decide(content('2024'));
    expect(decision.audit.blockers).toEqual([]);
    expect(decision.status).toBe('written');
  });

  it('配信値の年が書いたときから変わったら公開しない (書き直しが要る)', () => {
    const decision = decide(content('2023'));
    expect(decision.status).toBe('blocked');
    expect(decision.audit.blockers.join('\n')).toContain('2023');
  });

  it('形が違うファイルは例外で段を止めず公開しないだけにする', () => {
    const decision = decide({ schemaVersion: 2 });
    expect(decision.status).toBe('blocked');
    expect(decision.audit.blockers).toHaveLength(1);
  });
});

describe('章の解説の公開', () => {
  it('監査に落ちた章だけを外し、本文は公開する', () => {
    const decision = decide({
      ...content('2024'),
      chapters: [{ key: 'no-such-chapter', body: '出荷額は全国で最も大きい位置にあります。'.repeat(4), basedOn: [{ rankingKey: 'manufacturing-shipment-amount', yearCode: '2024' }] }],
    });
    expect(decision.status).toBe('written');
    expect(decision.audit.chapterBlockers['no-such-chapter'].join()).toContain('カタログに無い章');
    expect(decision.status === 'written' && decision.content).not.toHaveProperty('chapters');
  });
});

describe('git に置いた章の解説', () => {
  it('章の key はテーマのカタログの章にあり、カタログと同じ順に 1 つずつ並ぶ', () => {
    const root = fileURLToPath(new URL('../../../../../data/areas/theme-commentary', import.meta.url));
    const problems: string[] = [];
    // 章の解説は判定待ちで 0 件のことがある。読み取りの空振りはファイル数で見る
    let files = 0;
    for (const themeKey of readdirSync(root)) {
      const sections = (THEME_CATALOGS[themeKey]?.sections ?? []).map((section) => section.key);
      for (const name of readdirSync(path.join(root, themeKey))) {
        const { chapters = [] } = JSON.parse(readFileSync(path.join(root, themeKey, name), 'utf8')) as { chapters?: Array<{ key: string }> };
        const keys = chapters.map((chapter) => chapter.key);
        files++;
        if (keys.join() !== sections.filter((key) => keys.includes(key)).join()) problems.push(`${themeKey}/${name}: ${keys.join(',')}`);
      }
    }
    expect(files).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });
});

describe('themeCommentaryMetrics', () => {
  it('role が context の指標を解説の事実から外し、表示順と shortLabel を保つ', () => {
    const catalog = {
      metrics: [
        { rankingKey: 'a', shortLabel: 'A', role: 'primary' },
        { rankingKey: 'b', shortLabel: 'B', role: 'context' },
        { rankingKey: 'c', shortLabel: 'C', role: 'secondary' },
      ],
    } as unknown as ThemeCatalog;
    expect(themeCommentaryMetrics(catalog)).toEqual([
      { rankingKey: 'a', label: 'A' },
      { rankingKey: 'c', label: 'C' },
    ]);
  });
});

describe('buildOverviewFactsFromDatabook (県のトップ)', () => {
  function metric(rank: number, label: string, category: string, rankDirection: 'desc' | 'asc' = 'desc') {
    return {
      value: 12.5,
      rank,
      year: '2024年',
      unit: '％',
      nationalAvg: 10,
      highlight: {
        label,
        category,
        source: '社会・人口統計体系',
        isKakei: false,
        margin: 1,
        prominence: 0,
        polarity: null,
        published: true,
        rankedCount: 47,
        rankDirection,
      },
    };
  }

  it('ページの「特徴」と同じ選定関数で上位・下位を取り、値・年・順位・向きを事実にする (中位は入れない)', () => {
    const databook = {
      metrics: {
        'top-metric': metric(1, '上位の指標', 'population'),
        'middle-metric': metric(24, '中位の指標', 'economy'),
        'bottom-metric': metric(47, '下位の指標', 'housing', 'asc'),
      },
    } as unknown as Parameters<typeof buildOverviewFactsFromDatabook>[1];
    const facts = buildOverviewFactsFromDatabook('13000', databook);
    expect(facts.areaName).toBe('東京都');
    expect(facts.metrics.map((m) => [m.rankingKey, m.yearName, m.value, m.rank, m.rankOrder])).toEqual([
      ['top-metric', '2024年', '12.5%', 1, '大きい順'],
      ['bottom-metric', '2024年', '12.5%', 47, '小さい順'],
    ]);
  });

  it('databook が無ければ事実は 0 件 (監査で公開しない)', () => {
    expect(buildOverviewFactsFromDatabook('13000', null).metrics).toEqual([]);
  });
});
