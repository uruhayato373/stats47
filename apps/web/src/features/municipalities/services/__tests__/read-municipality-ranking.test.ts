import { buildMunicipalityRankingMeta } from '@stats47/ranking';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { pickFromMunicipalityRankings, readMunicipalityRanking } from '../read-municipality-ranking';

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

/**
 * 守る意図: 市区町村のテーマのページは最大 148 指標を読む。全国の値を一度に開くとメモリの上限に近づくので、
 * 同時に開く数を絞り、選んだ分だけを返す (THEME-R2-FETCH-FANOUT-01)。
 */
describe('pickFromMunicipalityRankings', () => {
  const keys = Array.from({ length: 40 }, (_, i) => `metric-${i}`);

  beforeEach(() => {
    vi.mocked(getMetricConfig).mockReturnValue(undefined as never);
    vi.mocked(readMunicipalityRankingItem).mockResolvedValue({ title: '指標' } as never);
  });

  it('同時に開く値を 12 指標までに絞り、指標の順に返す', async () => {
    let open = 0;
    let peak = 0;
    vi.mocked(readMunicipalityRankingValues).mockImplementation(async () => {
      open += 1;
      peak = Math.max(peak, open);
      await new Promise((resolve) => setTimeout(resolve, 1));
      open -= 1;
      return { values: [] } as never;
    });

    expect(await pickFromMunicipalityRankings(keys, (key) => key)).toEqual(keys);
    expect(peak).toBe(12);
  });

  it('値が無い指標と、選ぶものが無い指標は落とす', async () => {
    vi.mocked(readMunicipalityRankingValues).mockImplementation(async (key) => (key === 'metric-0' ? null : ({ values: [] } as never)));

    expect(await pickFromMunicipalityRankings(['metric-0', 'metric-1', 'metric-2'], (key) => (key === 'metric-1' ? null : key))).toEqual(['metric-2']);
  });

  it('1 つでも読み取りに失敗したら投げる', async () => {
    vi.mocked(readMunicipalityRankingValues).mockImplementation(async (key) => {
      if (key === 'metric-3') throw new Error('R2 timeout');
      return { values: [] } as never;
    });

    await expect(pickFromMunicipalityRankings(keys, (key) => key)).rejects.toThrow('R2 timeout');
  });
});
