import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RankingSvgMap } from '../RankingSvgMap';

import type { MapVisualizationConfig } from '@stats47/visualization/d3';

const shapes = ['1', '2', '3', '4', '5', '6'].map((code) => ({ code, name: `地域${code}`, d: 'M0 0H1V1Z' }));
const data = shapes.slice(0, 5).map((shape, index) => ({ areaCode: shape.code, value: (index + 1) * 10 }));
const sequential = { colorScheme: 'interpolateBlues', colorSchemeType: 'sequential' } as MapVisualizationConfig;

function renderMap(colorConfig: MapVisualizationConfig, formatValue?: (value: number) => string) {
  return render(
    <RankingSvgMap shapes={shapes as never} insetLine={undefined as never} data={data as never} colorConfig={colorConfig} unit="人" decimalPlaces={0} formatValue={formatValue} colorNote="分布: 順位で分ける" borderColor="#fff" />,
  );
}

/** 地図に色の意味が書かれておらず、濃い色が何人なのかを読めなかった (#1363) */
describe('RankingSvgMap の凡例', () => {
  it('連続の配色は帯の両端に最小・最大の値を、データの無い地域があればその色も書く', async () => {
    renderMap(sequential);
    const legend = await screen.findByRole('group', { name: '色と値の対応' });
    expect(legend).toHaveTextContent('10 人');
    expect(legend).toHaveTextContent('50 人');
    expect(screen.getByText('データなし')).toBeInTheDocument();
    expect(screen.getByText('分布: 順位で分ける')).toBeInTheDocument();
  });

  it('区分の配色は色ごとに値の範囲を、渡された書き方で書く', async () => {
    renderMap({ ...sequential, classification: { method: 'threshold', thresholds: [20, 40] } } as MapVisualizationConfig, (value) => `${value}億円`);
    await waitFor(() => expect(screen.getByRole('list', { name: '色と値の対応' })).toBeInTheDocument());
    expect([...screen.getByRole('list', { name: '色と値の対応' }).children].map((item) => item.textContent)).toEqual(['20億円未満', '40億円未満', '40億円以上', 'データなし']);
  });
});
