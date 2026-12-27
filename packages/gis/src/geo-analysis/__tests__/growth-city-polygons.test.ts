import { describe, expect, it } from 'vitest';

import { CODE_PROPERTY } from '../../mlit/utils/ward-mode-topology';
import { cityLocator, halfMeshArea, halfMeshIndex, halfMeshesByCity } from '../growth/city-polygons';
import { PREFS, meshCenter, type Run } from '../growth/common';
import { writeMetricValues, type MunicipalityRow } from '../growth/municipalities';

const ring = (w: number, s: number, e: number, n: number) => [[w, s], [e, s], [e, n], [w, n], [w, s]];
/** 札幌市中央区 (真ん中に北区の飛び地)・隣の函館市・北方領土・所属未定地の境界。 */
const topology = {
  type: 'Topology',
  arcs: [ring(141, 43, 141.1, 43.1), ring(141.04, 43.04, 141.06, 43.06), ring(141.1, 43, 141.2, 43.1), ring(146, 44, 146.1, 44.1), ring(141.3, 43, 141.31, 43.01)],
  objects: { city: { type: 'GeometryCollection', geometries: [
    { type: 'Polygon', arcs: [[0], [1]], properties: { [CODE_PROPERTY]: '01101' } },
    { type: 'Polygon', arcs: [[1]], properties: { [CODE_PROPERTY]: '01102' } },
    { type: 'Polygon', arcs: [[2]], properties: { [CODE_PROPERTY]: '01202' } },
    { type: 'Polygon', arcs: [[3]], properties: { [CODE_PROPERTY]: '01695' } },
    { type: 'Polygon', arcs: [[4]], properties: { [CODE_PROPERTY]: '01000' } },
  ] } },
};
const fake = (data: unknown = topology) => {
  const checks: { name: string; ok: boolean }[] = [];
  const written = new Map<string, unknown>();
  const run = {
    fetchInput: async () => Buffer.from(JSON.stringify(data)),
    check: (name: string, ok: boolean) => { checks.push({ name, ok }); },
    write: (file: string, body: unknown) => { written.set(file, body); },
  } as unknown as Run;
  return { run, checks, written };
};

describe('点の市区町村', () => {
  it('穴の中は飛び地の市区町村にし、海岸のずれは 5km 以内の境界に付ける', async () => {
    const { run, checks } = fake();
    const { locate } = await cityLocator(run);
    expect(locate(141.02, 43.02)).toEqual({ code: '01101', inside: true });
    expect(locate(141.05, 43.05)).toEqual({ code: '01102', inside: true });
    expect(locate(141.205, 43.095)).toMatchObject({ code: '01202', inside: false });
    expect(checks.every((c) => c.ok)).toBe(true);
  });

  it('どの境界からも遠い点は、近い市区町村に推測で付けず止める', async () => {
    const { locate } = await cityLocator(fake().run);
    expect(() => locate(146.05, 44.05)).toThrow('市区町村が決まらない');
  });

  it('名簿に無い市区町村コードがあれば検算が落ちる', async () => {
    const { run, checks } = fake({ ...topology, objects: { city: { type: 'GeometryCollection', geometries: [{ type: 'Polygon', arcs: [[0]], properties: { [CODE_PROPERTY]: '01999' } }] } } });
    await cityLocator(run);
    expect(checks.some((c) => !c.ok)).toBe(true);
  });
});

describe('市区町村の中の 500m 区画', () => {
  it('人口の区画コードから求めた番号が、塗った区画の番号と一致する', async () => {
    const [x, y] = meshCenter('523361101');
    const [w, h] = [1 / 160, 1 / 240];
    const owner = halfMeshesByCity([{ code: 'A', rings: [ring(x - w / 2, y - h / 2, x + w / 2, y + h / 2)], box: [0, 0, 0, 0] }]);
    expect([...owner]).toEqual([[halfMeshIndex(x, y), 'A']]);
  });

  it('区画の面積の和が、球面で求めた面の面積と合う', () => {
    const owner = halfMeshesByCity([{ code: 'A', rings: [ring(139, 35, 139.2, 35.2)], box: [0, 0, 0, 0] }]);
    const expected = 6_371_000 ** 2 * ((0.2 * Math.PI) / 180) * (Math.sin((35.2 * Math.PI) / 180) - Math.sin((35 * Math.PI) / 180));
    expect(Math.abs(owner.size * halfMeshArea(35.1) - expected) / expected).toBeLessThan(0.001);
  });
});

describe('指標の値の書き出し', () => {
  const values = (value: number, unit?: string) => {
    const { run, checks, written } = fake();
    const rows = [{ code: '01101', municipality: true, excluded: '', sums: {} }] as unknown as MunicipalityRow[];
    writeMetricValues(run, 'm', '2020', PREFS.map((p) => ({ areaCode: p.areaCode, value: 1 })), { rows, value: () => value }, unit);
    return { ok: checks.every((c) => c.ok), body: written.get('evidence/metric-values.json') as { unit?: string } };
  };
  it('割合は 100 を超えたら落とし、密度や駅の数は単位を残して通す', () => {
    expect(values(101).ok).toBe(false);
    expect(values(17_000, '人/km²')).toMatchObject({ ok: true, body: { unit: '人/km²' } });
    expect(values(-1, '駅').ok).toBe(false);
  });
});
