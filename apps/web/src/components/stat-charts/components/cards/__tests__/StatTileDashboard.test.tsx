import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { StatTileDashboard } from '../StatTileDashboard';

const { fetchEstatData, fetchMetricData } = vi.hoisted(() => ({ fetchEstatData: vi.fn(), fetchMetricData: vi.fn() }));
vi.mock('../../../services', () => ({ fetchEstatData, fetchMetricData }));

const row = (yearCode: string, value: number | null, unit = '') => ({
  areaCode: '13000', areaName: '東京都', metricKey: 'm', yearCode, yearName: `${yearCode}年`, value, unit,
});

type Props = Parameters<typeof StatTileDashboard>[0];
async function renderTile(title: string, config: Partial<Props['config']> = { estatParams: { statsDataId: '1' } as never }) {
  const common = { title, area: { areaCode: '13000', areaName: '東京都', areaType: 'prefecture' } } as Props['common'];
  return render(await StatTileDashboard({ common, config: config as Props['config'] }));
}

describe('StatTileDashboard (componentType kpi-card)', () => {
  beforeEach(() => {
    fetchEstatData.mockReset();
  });

  it('共通の数値タイルで描き、出生率の有効な小数 2 桁を丸めない', async () => {
    fetchEstatData.mockResolvedValue({ data: [row('2024', 1.15)] });
    const { container } = await renderTile('合計特殊出生率');
    expect(container.querySelector('[data-slot-kind="stat-tile"]')).not.toBeNull();
    expect(screen.getByText('1.15')).toBeInTheDocument();
    expect(screen.queryByText('1.2')).not.toBeInTheDocument();
  });

  it('整数の指標に小数を付けず、題の括弧を補足に分け、前年からの増減を添える', async () => {
    fetchEstatData.mockResolvedValue({ data: [row('2023', 1000, '館'), row('2024', 1234, '館')] });
    const { container } = await renderTile('図書館数（人口100万人当たり）');
    expect(container.querySelector('dd')!.textContent).toBe('1,234館+23.4%');
    expect(screen.getByText('人口100万人当たり')).toBeInTheDocument();
    expect(screen.getByText('2024年')).toBeInTheDocument();
  });

  it('指標キーだけの設定は、その指標の値を描く (看護師の平均年収などの計算指標)', async () => {
    fetchMetricData.mockResolvedValue({ data: [row('2023', 522.83, '万円')] });
    await renderTile('看護師の平均年収', { rankingKeys: ['nurse-annual-income'] });
    expect(fetchMetricData).toHaveBeenCalledWith('13000', 'nurse-annual-income');
    expect(screen.getByText('2023年')).toBeInTheDocument();
  });

  it('取得の失敗と設定の欠けは、タイルではなく共通のエラー表示にする', async () => {
    fetchEstatData.mockRejectedValue(new Error('down'));
    const failed = await renderTile('人口');
    expect(failed.container.textContent).toContain('データの取得に失敗しました');
    failed.unmount();
    const missing = await renderTile('人口', {});
    expect(missing.container.textContent).toContain('APIパラメータがありません');
  });
});
