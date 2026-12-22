import { describe, expect, it } from 'vitest';
import { parseBusRouteGml } from '../bus-route-gml';

const curve = (id: string, pos: string) =>
  `<gml:Curve gml:id="${id}"><gml:segments><gml:LineStringSegment><gml:posList>${pos}</gml:posList></gml:LineStringSegment></gml:segments></gml:Curve>`;
const route = (id: string, href: string, boc: string) =>
  `<ksj:BusRoute gml:id="${id}"><ksj:loc xlink:href="#${href}"/><ksj:boc>${boc}</ksj:boc></ksj:BusRoute>`;

describe('N07 県別 GML', () => {
  it('緯度・経度の順を入れ替え、参照先の線と事業者名を路線の順で返す', () => {
    const xml = curve('cv2', '35 139 35.5 139.5') + curve('cv1', '34 138\n34.5 138.5') + route('br1', 'cv1', 'A&amp;B') + route('br2', 'cv2', '三宅村');
    expect(parseBusRouteGml(xml)).toEqual([
      { type: 'Feature', properties: { featureType: 'BusRoute', gmlId: 'br1', boc: 'A&B' }, geometry: { type: 'LineString', coordinates: [[138, 34], [138.5, 34.5]] } },
      { type: 'Feature', properties: { featureType: 'BusRoute', gmlId: 'br2', boc: '三宅村' }, geometry: { type: 'LineString', coordinates: [[139, 35], [139.5, 35.5]] } },
    ]);
  });
  it('線への参照切れと欠けた座標を推測で補わない', () => {
    expect(() => parseBusRouteGml(route('br1', 'cv9', 'X'))).toThrow('br1');
    expect(() => parseBusRouteGml(curve('cv1', '34 138 35') + route('br1', 'cv1', 'X'))).toThrow('cv1');
  });
});
