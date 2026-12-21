import { CAPITAL_CITY_SCOPE, type RankingItem } from '@stats47/ranking';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';


import { RankingDataTable } from '..';

import type { StatsSchema } from '@stats47/types';

const value = (areaCode: string, areaName: string, v: number | null): StatsSchema => ({
  metricKey: 'rice-consumption-quantity',
  areaType: 'prefecture',
  areaCode,
  areaName,
  yearCode: '2024',
  yearName: '2024年',
  value: v as number,
  unit: 'kg',
});

const ITEM = { rankingKey: 'rice-consumption-quantity', title: '米の購入数量', unit: 'kg' } as RankingItem;

/** 県庁所在市の指標では、行の名前は市の名前に替わって表へ渡る (withCapitalCityNames) */
const CITY_VALUES = [value('07000', '福島市', 75.3), value('06000', '山形市', 70.1), value('13000', '東京都区部', null)];

describe('RankingDataTable の地域名の行き先 (KAKEI-AREA-LABEL-01)', () => {
  it('都道府県の指標では県名がその県のページを開く', () => {
    render(<RankingDataTable rankingValues={[value('07000', '福島県', 75.3)]} rankingItem={ITEM} />);

    expect(screen.getByRole('link', { name: '福島県' })).toHaveAttribute('href', '/areas/07000');
  });

  it('県庁所在市の指標では市名が順位と同じ詳細パネルを開き、県のページへは飛ばさない', () => {
    const onSelectArea = vi.fn();
    render(
      <RankingDataTable rankingValues={CITY_VALUES} rankingItem={ITEM} areaScope={CAPITAL_CITY_SCOPE} onSelectArea={onSelectArea} />,
    );

    expect(screen.queryByRole('link', { name: '福島市' })).toBeNull();
    const row = screen.getByText('福島市').closest('tr');
    expect(row).not.toBeNull();
    // 順位と市名の 2 つのボタンが同じ県コードを開く
    const buttons = within(row as HTMLElement).getAllByRole('button', { name: '福島市の詳細を開く' });
    expect(buttons).toHaveLength(2);
    for (const button of buttons) fireEvent.click(button);
    expect(onSelectArea).toHaveBeenCalledTimes(2);
    expect(onSelectArea).toHaveBeenNthCalledWith(1, '07000');
    expect(onSelectArea).toHaveBeenNthCalledWith(2, '07000');
  });

  it('県庁所在市の指標で詳細パネルが無い表は、市名を県へのリンクにせず文字で出す', () => {
    render(<RankingDataTable rankingValues={CITY_VALUES} rankingItem={ITEM} areaScope={CAPITAL_CITY_SCOPE} />);

    expect(screen.getByText('福島市')).toBeInTheDocument();
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('値の無い市は表の行に出さない', () => {
    render(<RankingDataTable rankingValues={CITY_VALUES} rankingItem={ITEM} areaScope={CAPITAL_CITY_SCOPE} />);

    expect(screen.queryByText('東京都区部')).toBeNull();
  });
});
