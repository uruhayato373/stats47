// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/ranking/widgets', () => ({ RankingMapChartClient: () => <p>地図の中身</p> }));

import { MunicipalityNationalMap } from '../components/MunicipalityNationalMap';
import { MunicipalityRankingMapSection } from '../components/MunicipalityRankingMapSection';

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

  // 守る意図: 形データを HTML に載せない (載せると描画の CPU と ISR の保存量が増える。CF-CPU-FOLLOWUP-01)
  it('県別の地図は、その県の形だけをブラウザが読む', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    const section = (
      <MunicipalityRankingMapSection
        visualization={{} as never}
        unit="百万円"
        decimalPlaces={0}
        prefectureCode="23000"
        values={[{ areaCode: '23211', areaName: '愛知県 豊田市', prefectureCode: '23000', value: 1, rank: 1 }]}
      />
    );
    renderToStaticMarkup(section);
    expect(fetchMock).not.toHaveBeenCalled();
    render(section);
    expect(await screen.findByText('地図の中身')).toBeTruthy();
    expect(fetchMock.mock.calls).toEqual([['/api/mf-topo/23']]);
  });
});
