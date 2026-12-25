// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/ranking/widgets', () => ({ RankingMapChartClient: () => <p>地図の中身</p> }));

import { MunicipalityNationalMap } from '../components/MunicipalityNationalMap';

/** 守る意図: 形データが読めないとき、地図の枠が空のまま黙って残らない。表で読めることを伝え、読み直せる */
describe('MunicipalityNationalMap の失敗', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', class {
      constructor(private readonly callback: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() { this.callback([{ isIntersecting: true }]); }
      disconnect() {}
    });
    vi.stubGlobal('requestIdleCallback', (run: () => void) => { run(); return 1; });
    vi.stubGlobal('cancelIdleCallback', () => {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it('失敗を書き、読み直すと地図を出す', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false, status: 503 }).mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    render(<MunicipalityNationalMap title="製造品出荷額等" visualization={{} as never} unit="百万円" decimalPlaces={0} values={[]} />);
    expect(await screen.findByText(/地図を読み込めませんでした/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '地図を読み直す' }));
    expect(await screen.findByText('地図の中身')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
