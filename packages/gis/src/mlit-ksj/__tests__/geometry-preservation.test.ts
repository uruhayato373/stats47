import { feature } from 'topojson-client';
import { describe, expect, it } from 'vitest';

import { convertGeoJsonFeatureCollectionToTopoJson as convert } from '../converter';
import { hasBrokenArea, isAreaRing } from '../geometry';

const outer = [[0,0],[2,0],[2,2],[0,2],[0,0]];
const small = [[1,1],[1.000001,1],[1,1.000001],[1,1]];
function roundtrip(geometry: unknown, quantize = 10000) {
  const { topology } = convert({ type: 'FeatureCollection',
    features: [{ type: 'Feature', geometry, properties: { key: 17 } }] },
  'A52', { quantize, simplifyQuantile: 0.01 });
  return feature(topology, topology.objects.a52);
}

describe('国土数値情報の簡略化', () => {
  it('1%削減指定で線の中間点をほぼすべて捨てない', () => {
    const coordinates = Array.from({length: 201}, (_, i) => [i, Math.sin(i)]);
    expect(roundtrip({type:'LineString', coordinates}, 0)).toMatchObject({
      features: [{geometry: {coordinates: expect.any(Array)}}],
    });
    const decoded = roundtrip({type:'LineString', coordinates}, 0);
    if (decoded.type !== 'FeatureCollection' || decoded.features[0].geometry.type !== 'LineString') throw Error('shape');
    expect(decoded.features[0].geometry.coordinates.length).toBeGreaterThan(190);
  });
  it('量子化で穴が潰れる場合は元の精度まで戻す', () => {
    const geometry = {type:'Polygon', coordinates: [outer, small]};
    expect(roundtrip(geometry)).toMatchObject({ features: [{geometry, properties:{key:17}}] });
  });
  it('原典の面自体が退化したら中断し、複合図形の穴も検出する', () => {
    const flat = [[0,0],[1,1],[2,2],[0,0]];
    expect(isAreaRing(outer.slice(0,4))).toBe(false);
    expect(hasBrokenArea({ type:'GeometryCollection', geometries: [
      {type:'MultiPolygon',coordinates:[[outer,flat]]}]})).toBe(true);
    expect(() => roundtrip({type:'Polygon',coordinates:[flat]})).toThrow('退化');
  });
});
