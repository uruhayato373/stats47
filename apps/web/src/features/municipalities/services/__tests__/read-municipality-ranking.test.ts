import { buildMunicipalityRankingMeta } from '@stats47/ranking';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readMunicipalityRanking } from '../read-municipality-ranking';

/**
 * 守る意図: 市区町村ランキングページが使う年名 (題の【2023年】・最新年・説明文) は、R2 の配信値ではなく
 * 指標の定義の yearFormat に従う。暦年の指標が R2 では「2023年度」でも、ページには「2023年」と出す。
 */
vi.mock('server-only', () => ({}));
vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react')>()),
  cache: <T,>(fn: T) => fn,
}));
vi.mock('@stats47/data-configs', () => ({ getMetricConfig: vi.fn() }));
vi.mock('@stats47/ranking/server', () => ({
  readMunicipalityRankingItem: vi.fn(),
  readMunicipalityRankingValues: vi.fn(),
  readMunicipalityRankingAiContent: vi.fn(),
}));

const { getMetricConfig } = await import('@stats47/data-configs');
const { readMunicipalityRankingItem, readMunicipalityRankingValues } = await import('@stats47/ranking/server');

describe('readMunicipalityRanking の年名', () => {
  beforeEach(() => {
    vi.mocked(readMunicipalityRankingItem).mockResolvedValue({
      title: '製造品出荷額等',
      latestYear: { yearCode: '2023', yearName: '2023年度' },
    } as never);
    vi.mocked(readMunicipalityRankingValues).mockResolvedValue({
      yearCode: '2023',
      yearName: '2023年度',
      unit: '百万円',
      count: 1,
      values: [{ areaCode: '14130', areaName: '神奈川県 川崎市', prefectureCode: '14', value: 5_000_000, rank: 1 }],
    } as never);
  });

  it('暦年の指標は R2 が「2023年度」でも題に【2023年】と出る', async () => {
    vi.mocked(getMetricConfig).mockReturnValue({ yearFormat: 'calendar' } as never);

    const { item, values } = await readMunicipalityRanking('manufacturing-shipment-amount');
    const { title } = buildMunicipalityRankingMeta(item!, values!);

    expect(title).toContain('【2023年】');
    expect(item!.latestYear.yearName).toBe('2023年');
  });

  it('年度の指標は【2023年度】のまま', async () => {
    vi.mocked(getMetricConfig).mockReturnValue({ yearFormat: 'fiscal' } as never);

    const { values } = await readMunicipalityRanking('some-fiscal-metric');

    expect(values!.yearName).toBe('2023年度');
  });
});
