import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/dynamic', () => ({
  default:
    () =>
    ({ urls, label }: { urls: string[]; label: string }) => (
      <div data-testid="map" data-label={label}>
        {urls.join('\n')}
      </div>
    ),
}));

import { GeoSourceExplorer } from '../GeoSourceExplorer';

const item = (dataId: string, version: string, files: [string, string][]) => ({
  dataId,
  version,
  sourceUrl: 'https://nlftp.mlit.go.jp/',
  assets: files.map(([file, label]) => ({
    key: `gis/mlit-ksj/${dataId}/${version}/${file}`,
    label,
    bytes: 150_000,
  })),
});

describe('GIS の単体ページの最初の表示', () => {
  it('三大都市圏は 3 つの圏の全ファイルを一度に開く', () => {
    render(
      <GeoSourceExplorer
        item={item('A03', '03', [
          ['CHUBU-tky/c.topojson', '中部圏'],
          ['KINKI-tky/k.topojson', '近畿圏'],
          ['SYUTO-tky/s.topojson', '首都圏'],
        ])}
      />
    );
    const map = screen.getByTestId('map');
    expect(map.dataset.label).toBe('三大都市圏すべて（首都圏・中部圏・近畿圏）');
    const urls = map.textContent!.split('\n');
    expect(urls).toHaveLength(3);
    for (const [index, region] of ['CHUBU', 'KINKI', 'SYUTO'].entries()) {
      expect(urls[index]).toContain(`/api/geo/source/A03/${index}?file=`);
      expect(urls[index]).toContain(region);
    }
  });

  it('ほかのデータは今までどおり代表の 1 区画だけを開く', () => {
    render(
      <GeoSourceExplorer
        item={item('P04', '20', [
          ['23.topojson', '愛知県'],
          ['13.topojson', '東京都'],
        ])}
      />
    );
    const map = screen.getByTestId('map');
    expect(map.dataset.label).toBe('東京都');
    expect(map.textContent).toContain('/api/geo/source/P04/1?file=');
    expect(map.textContent!.split('\n')).toHaveLength(1);
  });
});
