import { readRankingItemFromR2, readRankingValuesFromR2 } from '@stats47/ranking/server';
import { err, ok } from '@stats47/types';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const drawn = vi.hoisted(() => vi.fn());
vi.mock('@stats47/ranking/server', () => ({ readRankingItemFromR2: vi.fn(), readRankingValuesFromR2: vi.fn() }));
vi.mock('../RadarChartDashboardClient', () => ({
  RadarChartDashboardClient: (props: unknown) => { drawn(props); return <div data-testid="radar" />; },
}));

import { RadarChartDashboard } from '../RadarChartDashboard';

const keys = ['a', 'b', 'c', 'd'];
const props = {
  common: { title: '財政の指標', area: { areaCode: '24000', areaName: '三重県', areaType: 'prefecture' } },
  config: { axes: keys.map((key) => ({ key, label: `軸${key}` })) },
} as never;
const rows = (rank: number | null) => ok([{ areaCode: '24000', rank }]);

describe('RadarChartDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(readRankingItemFromR2).mockResolvedValue(ok({ latestYear: { yearCode: '2024' } }) as never);
    vi.mocked(readRankingValuesFromR2).mockResolvedValue(rows(1) as never);
  });

  it.each([
    ['定義', () => vi.mocked(readRankingItemFromR2).mockResolvedValueOnce(err(new Error('R2')))],
    ['値', () => vi.mocked(readRankingValuesFromR2).mockResolvedValueOnce(err(new Error('R2')))],
  ])('%sを読めないとき 0 点 (47 位と同じ) で描かず、失敗と伝える', async (_name, fail) => {
    fail();
    render(await RadarChartDashboard(props));
    expect(screen.getByText('データの取得に失敗しました')).toBeInTheDocument();
    expect(drawn).not.toHaveBeenCalled();
  });

  it('その県の値が無い軸は外し、残りの軸だけで描く', async () => {
    vi.mocked(readRankingValuesFromR2).mockImplementation(async (key) => (key === 'b' ? ok([]) : rows(47)) as never);
    render(await RadarChartDashboard(props));
    const json = JSON.stringify(drawn.mock.calls[0]);
    expect(json).toContain('軸a');
    expect(json).not.toContain('軸b');
  });

  it('残る軸が 3 本に満たなければ描かない', async () => {
    vi.mocked(readRankingValuesFromR2).mockImplementation(async (key) => (key === 'a' ? rows(1) : ok([])) as never);
    render(await RadarChartDashboard(props));
    expect(screen.getByText('データがありません')).toBeInTheDocument();
  });
});
