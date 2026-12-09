import { describe, expect, it } from 'vitest';

import { decideAreaThemeCommentary, themeCommentaryMetrics } from '../generate-area-theme-commentary';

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
