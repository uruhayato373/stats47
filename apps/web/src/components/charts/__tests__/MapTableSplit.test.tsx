import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MapTableSplit } from '../MapTableSplit';

const { trackUiInteraction } = vi.hoisted(() => ({ trackUiInteraction: vi.fn() }));
vi.mock('@/lib/analytics/events', () => ({ trackUiInteraction }));

/** 表を HTML から消さない (検索エンジンが表の中身を読む) ことと、狭い幅のタブの切り替えを固定する */
describe('MapTableSplit', () => {
  beforeEach(() => trackUiInteraction.mockClear());

  it('タブの切り替えは部品が 1 回の操作につき 1 件だけ送る。開いているタブを押しても送らない', async () => {
    const user = userEvent.setup();
    render(<MapTableSplit map={<div />} table={<table />} />);
    expect(trackUiInteraction).not.toHaveBeenCalled();
    await user.click(screen.getByRole('tab', { name: '地図' }));
    expect(trackUiInteraction).not.toHaveBeenCalled();
    await user.click(screen.getByRole('tab', { name: '表' }));
    expect(trackUiInteraction.mock.calls).toEqual([[{ action: 'tab_switch', target: 'table' }]]);
    // キーボードでも同じ 1 件 (左右の矢印で移り、Enter で選ぶ)
    trackUiInteraction.mockClear();
    await user.keyboard('{ArrowLeft}{Enter}');
    expect(trackUiInteraction.mock.calls).toEqual([[{ action: 'tab_switch', target: 'map' }]]);
  });

  it('地図と表の両方を常に DOM に描き、選んでいない側は hidden クラスで隠す (hidden 属性は使わない)', () => {
    render(<MapTableSplit map={<div data-testid="map">地図</div>} table={<table data-testid="table" />} />);
    const map = screen.getByTestId('map').parentElement!;
    const table = screen.getByTestId('table').parentElement!;
    expect(map.className).toContain('block');
    expect(map.className).not.toMatch(/(^|\s)hidden(\s|$)/);
    expect(table.className).toMatch(/(^|\s)hidden(\s|$)/);
    expect(table.className).toContain('@min-[640px]/viz:block');
    expect(table).not.toHaveAttribute('hidden');
  });

  it('表のタブを選ぶと表が見え、地図が隠れる。DOM からは消えない', () => {
    render(<MapTableSplit map={<div data-testid="map" />} table={<table data-testid="table" />} />);
    fireEvent.mouseDown(screen.getByRole('tab', { name: '表' }), { button: 0 });
    fireEvent.click(screen.getByRole('tab', { name: '表' }));
    expect(screen.getByTestId('table').parentElement!.className).not.toMatch(/(^|\s)hidden(\s|$)/);
    expect(screen.getByTestId('map').parentElement!.className).toMatch(/(^|\s)hidden(\s|$)/);
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });
});
