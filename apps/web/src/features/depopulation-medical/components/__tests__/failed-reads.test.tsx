import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const actions = vi.hoisted(() => ({ base: vi.fn(), detail: vi.fn(), sunshine: vi.fn() }));
vi.mock('../../actions', () => ({ fetchDepopulationMedicalBase: actions.base, fetchPrefDetail: actions.detail }));
vi.mock('@/features/sunshine-map/actions', () => ({ fetchSunshineMapMeta: actions.sunshine }));
vi.mock('@/features/theme-dashboard', () => ({ useThemePrefecture: () => ({ selectedPrefectureCode: '24000' }) }));
vi.mock('@/features/map-visualization/client', () => ({
  LEAFLET_MAP_COLORS: { depopulationMedical: { insideArea: 'red', outsideArea: 'blue', areaPolygon: 'gray' } },
}));

import { ThemeSunshineMapSection } from '@/features/sunshine-map';

import { DepopulationMedicalMapClient } from '../DepopulationMedicalMapClient';
import { ThemeDepopulationMedicalSection } from '../ThemeDepopulationMedicalSection';

const summary = {
  generatedAt: '2026-01-01T00:00:00Z',
  prefectures: [{ prefCode: '24000', prefName: '三重県', depopulationFacilities: 1, totalFacilities: 2, ratio: 0.5 }],
} as never;

/** 読み込みに失敗したとき、読み込み中の枠のまま止めず、読めなかったと伝える */
describe('地図の節の読み取り失敗', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('IntersectionObserver', class {
      constructor(private readonly callback: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() { this.callback([{ isIntersecting: true }]); }
      disconnect() {}
    });
  });

  it.each([
    ['ファイルが無い', () => actions.detail.mockResolvedValue(null)],
    ['通信が切れた', () => actions.detail.mockRejectedValue(new Error('network'))],
  ])('過疎地域と医療機関の県別の地図: %s', async (_name, fail) => {
    fail();
    await act(async () => { render(<DepopulationMedicalMapClient summary={summary} />); });
    expect(await screen.findByText(/地図データを読み込めませんでした/)).toBeInTheDocument();
  });

  it.each([
    ['過疎地域と医療機関', ThemeDepopulationMedicalSection, actions.base],
    ['日照地図', ThemeSunshineMapSection, actions.sunshine],
  ])('%s の節: 呼び出しの失敗を画面に出し、同じ要求を繰り返さない', async (_name, Section, action) => {
    action.mockRejectedValue(new Error('network'));
    await act(async () => { render(<Section />); });
    expect(await screen.findByText(/読み込めませんでした/)).toBeInTheDocument();
    expect(action).toHaveBeenCalledTimes(1);
  });
});
