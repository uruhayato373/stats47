import { fetchCities, to2DigitPrefCode } from '@stats47/area';
import { describe, expect, it } from 'vitest';

import { SCALE, aggregator, meshCenter, metres, nearestPointIndex, type Run } from '../growth/common';
import { LAT, LON, ROW, SPLIT, area, fillPoints, readGml } from '../growth/embankment-geometry';
import { municipalityRows } from '../growth/municipalities';

const recorder = () => {
  const checks: { name: string; ok: boolean }[] = [];
  return { checks, run: { check: (name: string, ok: boolean) => { checks.push({ name, ok }); } } as unknown as Run };
};

describe('meshCenter', () => {
  it('250m 区画 4 つの中心の平均が、親の 500m 区画の中心になる', () => {
    const [x, y] = meshCenter('523361101');
    const children = ['1', '2', '3', '4'].map((q) => meshCenter(`523361101${q}`));
    expect(children.reduce((s, c) => s + c[0], 0) / 4).toBeCloseTo(x, 9);
    expect(children.reduce((s, c) => s + c[1], 0) / 4).toBeCloseTo(y, 9);
  });
});

describe('nearestPointIndex', () => {
  it('格子をまたぐ遠い点でも、総当たりと同じ点を返す', () => {
    let seed = 7;
    const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
    const points = Array.from({ length: 60 }, (_, i) => ({ x: 128 + random() * 17, y: 26 + random() * 19, name: String(i) }));
    const nearest = nearestPointIndex(points);
    for (let n = 0; n < 200; n += 1) {
      const [x, y] = [128 + random() * 17, 26 + random() * 19];
      const best = points.reduce((m, p) => (metres(x, y, p.x, p.y) < metres(x, y, m.x, m.y) ? p : m));
      expect(nearest(x, y).point.name).toBe(best.name);
    }
  });
});

describe('盛土の面', () => {
  const square = (w: number, s: number, size: number) => [[w, s], [w + size, s], [w + size, s + size], [w, s + size], [w, s]];

  it('格子点の数 × 1 点の面積が、穴を除いた面積と合う', () => {
    const rings = [square(135.001, 35.001, 0.02), square(135.006, 35.006, 0.008)];
    const seen = new Set<number>();
    fillPoints(rings, (index) => seen.add(index));
    const cell = (111_000 / LAT) * (111_320 / LON) * Math.cos((35.01 * Math.PI) / 180);
    const expected = area(rings[0]!) - area(rings[1]!);
    expect(Math.abs(seen.size * cell - expected) / expected).toBeLessThan(0.02);
    // 穴の中央の格子点は塗られない。
    expect(seen.has(Math.floor(35.01 * LAT) * ROW + Math.floor(135.01 * LON))).toBe(false);
  });

  it('250m 区画と同じ形の面は、その区画の格子点だけをすべて塗る', () => {
    const [x, y] = meshCenter('5233611011');
    const [w, h] = [1 / 320, 1 / 480];
    const seen = new Set<number>();
    fillPoints([[[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2]]], (i) => seen.add(i));
    expect(seen.size).toBe(SPLIT * SPLIT);
  });

  it('GML の「緯度 経度」を経度・緯度に直し、属性と結ぶ', () => {
    const xml = `<gml:Curve gml:id="cv1_0"><gml:posList>35.0 135.0 35.0 135.1 35.1 135.1 35.0 135.0</gml:posList></gml:Curve>
<gml:Surface gml:id="sf1"><gml:PolygonPatch><gml:exterior><gml:curveMember xlink:href="#cv1_0"/></gml:exterior></gml:PolygonPatch></gml:Surface>
<ksj:LargeScaleFillSlope gml:id="id1"><ksj:bounds xlink:href="#sf1"/><ksj:fillSlopeClassification>1</ksj:fillSlopeClassification><ksj:prefectureCode>1</ksj:prefectureCode><ksj:administrativeCode>01101</ksj:administrativeCode></ksj:LargeScaleFillSlope>`;
    const [row] = readGml(xml);
    expect(row).toMatchObject({ pref: '01', city: '01101', type: '1' });
    expect(row!.polygons[0]![0]![1]).toEqual([135.1, 35.0]);
  });
});

describe('municipalityRows', () => {
  // 1 つの県に市区町村の行が 1,500 以上ある全国の集計を小さく作る代わりに、件数の検査が働くことも確かめる。
  it('政令指定都市は市全体と区の両方に足し、またがる区画は按分せず行の外に置く', () => {
    const agg = aggregator();
    for (const c of fetchCities()) if (c.level === '3' || !fetchCities().some((o) => o.prefCode === c.cityCode)) agg.push(to2DigitPrefCode(c.cityCode), c.cityCode, { cells: 30, pop: 100 });
    agg.push('01', '01101_01102', { cells: 1, pop: 7 });
    agg.push('01', '01101_01235', { cells: 1, pop: 5 });
    const { checks, run } = recorder();
    const { rows } = municipalityRows(run, agg, 'pop');
    const row = (code: string) => rows.find((r) => r.code === code)!;
    expect(row('01101').sums.pop).toBe(100);
    expect(row('01100').sums.pop).toBe(10 * 100 + 7);
    expect(row('01100').municipality).toBe(true);
    expect(row('01101').municipality).toBe(false);
    expect(row('13101').municipality).toBe(true);
    expect(checks.every((c) => c.ok)).toBe(true);
  });

  it('区画が少ない・またがる人口が多い市区町村は順位から外す', () => {
    const agg = aggregator();
    for (const c of fetchCities()) agg.push(to2DigitPrefCode(c.cityCode), c.cityCode, { cells: c.cityCode === '01202' ? 5 : 30, pop: 100 });
    agg.push('01', '01203_01204', { cells: 3, pop: 50 });
    const { rows } = municipalityRows(recorder().run, agg, 'pop');
    expect(rows.find((r) => r.code === '01202')!.excluded).toContain('区画が20未満');
    expect(rows.find((r) => r.code === '01203')!.excluded).toContain('2割以上');
    expect(rows.find((r) => r.code === '01205')!.excluded).toBe('');
  });

  it('区画から足した人口が国勢調査と 1 割以上ずれる市区町村は順位から外す', () => {
    const agg = aggregator();
    for (const c of fetchCities()) agg.push(to2DigitPrefCode(c.cityCode), c.cityCode, { cells: 30, PTN_2020: 100 * SCALE });
    const census = new Map(fetchCities().map((c) => [c.cityCode, c.cityCode === '01202' ? 112 : c.cityCode === '01203' ? 105 : 100]));
    const { rows } = municipalityRows(recorder().run, agg, 'PTN_2020', 20, census);
    expect(rows.find((r) => r.code === '01202')!.excluded).toContain('国勢調査と1割以上ずれる');
    expect(rows.find((r) => r.code === '01203')!.excluded).toBe('');
  });
});
