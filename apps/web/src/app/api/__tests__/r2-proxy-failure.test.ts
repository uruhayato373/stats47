// @vitest-environment node
import { NextRequest } from 'next/server';

import { err, ok } from '@stats47/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** R2 の一時的な失敗 (502) と、ファイルが無いこと (404) を分ける。どちらも保存しない */
const reads = vi.hoisted(() => ({
  json: vi.fn(), text: vi.fn(), bytes: vi.fn(), topology: vi.fn(), item: vi.fn(), values: vi.fn(),
}));
vi.mock('@stats47/r2-storage/server', () => ({
  fetchFromR2AsJson: reads.json, fetchFromR2AsString: reads.text, fetchFromR2: reads.bytes,
}));
vi.mock('@stats47/ranking/server', () => ({
  readRankingItemFromR2: reads.item, readRankingValuesFromR2: reads.values,
}));
vi.mock('@stats47/gis/server', () => ({ fetchMunicipalityTopologyForWardMode: reads.topology }));

import { GET as blogData } from '../blog-data/[...path]/route';
import { GET as flow } from '../flow/[feature]/[code]/route';
import { GET as geoHistory } from '../geo/history/[network]/[...file]/route';
import { GET as mfTopo } from '../mf-topo/[code]/route';
import { GET as rankingData } from '../ranking-data/[rankingKey]/route';
import { GET as themeYoy } from '../themes/[theme]/[file]/route';

const request = (query = '') => {
  const req = new NextRequest(`https://stats47.jp/api/x${query}`);
  Object.defineProperty(req, 'nextUrl', { value: new URL(req.url) });
  return req;
};
const params = <T,>(value: T) => ({ params: Promise.resolve(value) });
const fetchMock = vi.fn();
const failure = new Error('R2 timeout');

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('R2 を中継する API の失敗の返し方', () => {
  const blog = () => blogData(request(), params({ path: ['my-article', 'data', 'chart.json'] }));
  const history = () => geoHistory(request(), params({ network: 'railway', file: ['national.topojson'] }));
  const cityTopo = () => mfTopo(request(), params({ code: '28' }));

  it.each([
    ['記事の図のデータ', blog, reads.json],
    ['交通網の変遷', history, reads.bytes],
    ['市区町村の境界', cityTopo, reads.topology],
  ])('%s: 読み取りの例外は 502、無いときは 404', async (_name, call, read) => {
    read.mockRejectedValueOnce(failure);
    const failed = await call();
    expect(failed.status).toBe(502);
    expect(failed.headers.get('Cache-Control')).toContain('no-store');

    read.mockResolvedValueOnce(null);
    expect((await call()).status).toBe(404);
  });

  it.each([
    ['フロー', () => flow(request(), params({ feature: 'commute', code: '13' }))],
    ['県境', () => mfTopo(request(), params({ code: 'prefecture' }))],
    ['テーマの前年比', () => themeYoy(request(), params({ theme: 'population-dynamics', file: 'yoy-total-population.json' }))],
  ])('%s: 上流の 5xx と通信断は 502、404 は 404 で、控えは無期限にしない', async (_name, call) => {
    fetchMock.mockResolvedValueOnce(new Response('busy', { status: 503 }));
    const failed = await call();
    expect(failed.status).toBe(502);
    expect(failed.headers.get('Cache-Control')).toContain('no-store');

    fetchMock.mockRejectedValueOnce(failure);
    expect((await call()).status).toBe(502);

    fetchMock.mockResolvedValueOnce(new Response('none', { status: 404 }));
    expect((await call()).status).toBe(404);
    // force-cache だけの指定は Next のデータキャッシュで無期限になる
    expect(fetchMock.mock.calls[0][1]).toEqual({ next: { revalidate: 86400 } });
  });

  it('地図の境界データは 200 のまま検索結果から外す', async () => {
    reads.topology.mockResolvedValueOnce({ type: 'Topology' });
    fetchMock.mockResolvedValueOnce(new Response('{"type":"Topology"}'));
    for (const code of ['28', 'prefecture']) {
      const response = await mfTopo(request(), params({ code }));
      expect(response.status).toBe(200);
      expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
      expect(response.headers.get('Cache-Control')).toBe('public, max-age=86400');
      expect(await response.json()).toEqual({ type: 'Topology' });
    }
  });

  it.each([
    ['指標の読み取り失敗', () => err(failure)],
    ['最新年の欠落', () => ok({})],
  ])('ランキングデータ: %sのとき決まった年の値を返さず、空を保存しない', async (_name, item) => {
    reads.item.mockResolvedValue(item());
    reads.values.mockResolvedValue(ok([{ areaName: '東京都', value: 1 }]));
    const response = await rankingData(request(), params({ rankingKey: 'total-population' }));
    expect(await response.json()).toEqual([]);
    expect(response.headers.get('Cache-Control')).toContain('no-store');
    expect(reads.values).not.toHaveBeenCalled();
  });
});
