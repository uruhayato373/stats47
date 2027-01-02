import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildRecipe } from '../recipe';
import { applySupplements, readRetainedPublishedValues } from '../ingest/shape';
import type { MetricConfig } from '../types';

/**
 * e-Stat の外の取り込み (local-finance-years) が公開中の値に入れた年を、e-Stat の取り込みが消さないことを守る。
 * 壊れると、data-refresh や deploy の再取り込みのたびに 2023・2024 年度の財政指標がサイトから消える。
 */
const published = {
  rows: [
    { areaCode: '28100', yearCode: '2022', value: 0.7 },
    { areaCode: '28100', yearCode: '2023', value: 0.71 },
    { areaCode: '13101', yearCode: '2024', value: null },
  ],
};
const ok = (body: unknown) => async () => new Response(JSON.stringify(body), { status: 200 });

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('readRetainedPublishedValues', () => {
  it('指定した年の行だけを e-Stat の値の形で返し、値の無い行は「-」にする', async () => {
    vi.stubEnv('R2_PUBLIC_FETCH_URL', 'https://r2.example');
    const values = await readRetainedPublishedValues('fiscal-strength-index', 'city', [2023, 2024], ok(published));
    expect(values).toEqual([
      { '@area': '28100', '@time': '2023100000', $: '0.71' },
      { '@area': '13101', '@time': '2024100000', $: '-' },
    ]);
  });

  it('まだ公開していない指標 (404) は空、それ以外の失敗・URL 未設定は止める (年を消して上げないため)', async () => {
    vi.stubEnv('R2_PUBLIC_FETCH_URL', 'https://r2.example');
    await expect(readRetainedPublishedValues('k', 'city', [2023], async () => new Response('', { status: 404 }))).resolves.toEqual([]);
    await expect(readRetainedPublishedValues('k', 'city', [2023], async () => new Response('', { status: 500 }))).rejects.toThrow(/HTTP 500/);
    await expect(readRetainedPublishedValues('k', 'city', [2023], ok({}))).rejects.toThrow(/rows が無い/);
    vi.stubEnv('R2_PUBLIC_FETCH_URL', '');
    await expect(readRetainedPublishedValues('k', 'city', [2023], ok(published))).rejects.toThrow(/R2_PUBLIC_FETCH_URL/);
  });
});

const config = {
  key: 'fiscal-strength-index',
  years: { from: 2008, to: 2024 },
  yearFormat: 'fiscal',
  source: { kind: 'estat', statsDataId: '0000020204', cdCat01: 'D2201' },
  supplementalSources: [{
    years: [2023, 2024],
    source: { kind: 'retained-published', ingest: 'local-finance-years', displayName: '総務省「市町村決算カード」', url: 'https://www.soumu.go.jp/iken/zaisei/card.html' },
    reason: 'test',
  }],
} as unknown as MetricConfig;

describe('applySupplements (retained-published)', () => {
  it('e-Stat の 2022 年度までに、公開中の 2023・2024 年度を合流させる (e-Stat は叩かない)', async () => {
    vi.stubEnv('R2_PUBLIC_FETCH_URL', 'https://r2.example');
    vi.stubGlobal('fetch', ok(published));
    const fetched = { values: [{ '@area': '28100', '@time': '2022100000', $: '0.7' }], sources: [], raw: { totalNumber: 1, toNumber: 1 } };
    const notes: string[] = [];
    const merged = await applySupplements('APP', config, fetched as never, new Map(), notes, 'city');
    expect(merged.values.map((x) => `${x['@area']}:${x['@time'].slice(0, 4)}:${x.$}`))
      .toEqual(['28100:2022:0.7', '28100:2023:0.71', '13101:2024:-']);
    expect(notes).toEqual(['city-supplement=2023|2024']);
  });

  it('換算倍率を持つ指標では、後で倍率を掛けたときに公開中の値へ戻る大きさで合流させる', async () => {
    vi.stubEnv('R2_PUBLIC_FETCH_URL', 'https://r2.example');
    vi.stubGlobal('fetch', ok(published));
    const scaled = { ...config, source: { ...config.source, valueScale: 0.001 } } as unknown as MetricConfig;
    const fetched = { values: [], sources: [], raw: { totalNumber: 0, toNumber: 0 } };
    const merged = await applySupplements('APP', scaled, fetched as never, new Map(), [], 'city');
    expect(merged.values.map((x) => x.$)).toEqual(['710', '-']);
  });
});

describe('recipe (retained-published)', () => {
  it('補完の表に入れず retained に年・取り込み・出典・年の表記を載せる', () => {
    const ops = buildRecipe(config).ops;
    expect(ops?.supplements).toBeUndefined();
    expect(ops?.retained).toEqual([{ years: [2023, 2024], ingest: 'local-finance-years',
      source: { name: '総務省「市町村決算カード」', url: 'https://www.soumu.go.jp/iken/zaisei/card.html' }, yearSuffix: '年度' }]);
  });
});
