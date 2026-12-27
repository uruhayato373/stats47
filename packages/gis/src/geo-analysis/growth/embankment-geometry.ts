/** 大規模盛土造成地 (A54-23) の GML の読み取りと、面を格子点に写す処理。 */
import { to2DigitPrefCode } from '@stats47/area';

import { ensure } from './common';

/** 250m 区画の一辺を 10 等分する (経度 1/3200 度・緯度 1/4800 度。東京付近で約 28m × 23m)。 */
export const SPLIT = 10;
export const LON = 320 * SPLIT;
export const LAT = 480 * SPLIT;
export const ROW = 1_000_000;
export type Ring = number[][];

/** 環の内側にある格子点を、行ごとの交点から塗る (穴は偶奇で抜ける)。 */
export function fillPoints(rings: Ring[], visit: (index: number) => void, lon = LON, lat = LAT) {
  let south = Infinity;
  let north = -Infinity;
  for (const [, y] of rings[0]!) { south = Math.min(south, y!); north = Math.max(north, y!); }
  for (let j = Math.ceil(south * lat - 0.5); (j + 0.5) / lat <= north; j += 1) {
    const y = (j + 0.5) / lat;
    const xs: number[] = [];
    for (const ring of rings)
      for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) {
        const [ax, ay] = ring[i]!;
        const [bx, by] = ring[k]!;
        if (ay! > y !== by! > y) xs.push(((bx! - ax!) * (y - ay!)) / (by! - ay!) + ax!);
      }
    xs.sort((a, b) => a - b);
    for (let n = 0; n + 1 < xs.length; n += 2)
      for (let i = Math.ceil(xs[n]! * lon - 0.5); (i + 0.5) / lon < xs[n + 1]!; i += 1) visit(j * ROW + i);
  }
}

export function insideRing(x: number, y: number, ring: Ring) {
  let inside = false;
  for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) {
    const [ax, ay] = ring[i]!;
    const [bx, by] = ring[k]!;
    if (ay! > y !== by! > y && x < ((bx! - ax!) * (y - ay!)) / (by! - ay!) + ax!) inside = !inside;
  }
  return inside;
}

/** 楕円体を球で近似した面積 (m2)。公表の総面積との照合にだけ使う。 */
export function area(ring: Ring) {
  const k = Math.cos((ring[0]![1]! * Math.PI) / 180) * 111_320 * 111_000;
  let s = 0;
  for (let i = 0; i + 1 < ring.length; i += 1) s += ring[i]![0]! * ring[i + 1]![1]! - ring[i + 1]![0]! * ring[i]![1]!;
  return Math.abs((s / 2) * k);
}

export interface Embankment { pref: string; city: string; type: string; polygons: Ring[][] }

/** 県ごとの GML から、面 (外周と穴) と属性を読む。座標は「緯度 経度」の順で書かれている。 */
export function readGml(xml: string): Embankment[] {
  const curves = new Map<string, Ring>();
  for (const [, id, list] of xml.matchAll(/<gml:Curve gml:id="([^"]+)">[\s\S]*?<gml:posList>([\s\S]*?)<\/gml:posList>/g)) {
    const n = list!.trim().split(/\s+/).map(Number);
    ensure(n.length % 2 === 0 && n.every(Number.isFinite), `${id}: 座標が読めない`);
    curves.set(id!, Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i + 1]!, n[2 * i]!]));
  }
  const surfaces = new Map<string, Ring[][]>();
  for (const [, id, body] of xml.matchAll(/<gml:Surface gml:id="([^"]+)">([\s\S]*?)<\/gml:Surface>/g)) {
    surfaces.set(id!, [...body!.matchAll(/<gml:PolygonPatch>([\s\S]*?)<\/gml:PolygonPatch>/g)].map(([, patch]) =>
      [...patch!.matchAll(/<gml:(exterior|interior)>([\s\S]*?)<\/gml:\1>/g)].map(([, kind, ring], n) => {
        ensure((kind === 'exterior') === (n === 0), `${id}: 外周が先頭に無い`);
        const points = [...ring!.matchAll(/xlink:href="#([^"]+)"/g)].flatMap(([, ref]) => curves.get(ref!) ?? []);
        const [first, last] = [points[0], points[points.length - 1]];
        ensure(points.length >= 4 && first![0] === last![0] && first![1] === last![1], `${id}: 環が閉じていない`);
        return points;
      })
    ));
  }
  const tag = (body: string, name: string) => new RegExp(`<ksj:${name}>([^<]*)<`).exec(body)?.[1] ?? '';
  return [...xml.matchAll(/<ksj:LargeScaleFillSlope [^>]*>([\s\S]*?)<\/ksj:LargeScaleFillSlope>/g)].map(([, body]) => {
    const polygons = surfaces.get(/<ksj:bounds xlink:href="#([^"]+)"/.exec(body!)?.[1] ?? '');
    ensure(polygons && polygons.length > 0, '面の無い盛土がある');
    return { pref: to2DigitPrefCode(tag(body!, 'prefectureCode')), city: tag(body!, 'administrativeCode'), type: tag(body!, 'fillSlopeClassification'), polygons };
  });
}
