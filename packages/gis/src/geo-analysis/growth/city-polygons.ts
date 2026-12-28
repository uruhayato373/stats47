/** 市区町村の境界 (国土数値情報 N03 由来の分割版) で、点と格子点を市区町村に結ぶ。 */
import { fetchCities, isPrefectureAreaCode } from '@stats47/area';
import { buildMlitR2Path } from '../../mlit/utils/mlit-r2-path';
import { codeOf } from '../../mlit/utils/ward-mode-topology';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

import { R2, ensure, metres, type Cell, type Run } from './common';
import { fillPoints, insideRing, type Ring } from './embankment-geometry';
import { isFormerHamamatsuWard } from './municipalities';

/** 人の住む市区町村として扱わない北方領土の 6 村。 */
const NORTHERN = new Set(['01695', '01696', '01697', '01698', '01699', '01700']);
/** 海岸線・埋立地のずれとして、いちばん近い境界の市区町村に付ける上限 (m)。 */
const COAST = 5_000;

export interface CityPolygon { code: string; rings: Ring[]; box: [number, number, number, number] }

export async function cityPolygons(run: Run): Promise<CityPolygon[]> {
  const body = await run.fetchInput(`${R2}/${buildMlitR2Path({ type: 'allCities', wardMode: 'split' })}`);
  const topology = JSON.parse(body.toString('utf8')) as Topology<{ city: GeometryCollection<Record<string, unknown>> }>;
  const known = new Set(fetchCities().map((c) => c.cityCode));
  const unknown = new Set<string>();
  const out: CityPolygon[] = [];
  for (const f of feature(topology, topology.objects.city).features) {
    const code = codeOf(f as Parameters<typeof codeOf>[0]);
    if (NORTHERN.has(code)) continue;
    if (!known.has(code)) { unknown.add(code); continue; }
    ensure(f.geometry.type === 'Polygon' || f.geometry.type === 'MultiPolygon', `境界の形 ${f.geometry.type}`);
    for (const rings of (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as Ring[][]) {
      const [xs, ys] = [0, 1].map((k) => rings[0]!.map((p) => p[k]!));
      out.push({ code, rings, box: [Math.min(...xs!), Math.min(...ys!), Math.max(...xs!), Math.max(...ys!)] });
    }
  }
  run.check('名簿に無いコードは所属未定地 (県コード) だけ', [...unknown].every(isPrefectureAreaCode), [...unknown]);
  return out;
}

/** 点の市区町村を返す。among を渡すと、その市区町村の中だけで決める。どの境界にも入らない点は 5km 以内でいちばん近い境界に付け、それも無ければ止める (距離は境界の頂点まで)。 */
export async function cityLocator(run: Run) {
  const polygons = await cityPolygons(run);
  const D = 0.1;
  const grid = new Map<string, CityPolygon[]>();
  for (const p of polygons)
    for (let i = Math.floor(p.box[0] / D); i <= Math.floor(p.box[2] / D); i += 1)
      for (let j = Math.floor(p.box[1] / D); j <= Math.floor(p.box[3] / D); j += 1) {
        const key = `${i}:${j}`;
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key)!.push(p);
      }
  const locate = (x: number, y: number, among?: ReadonlySet<string>): { code: string; inside: boolean } => {
    const near = (key: string) => (grid.get(key) ?? []).filter((p) => !among || among.has(p.code));
    const [ci, cj] = [Math.floor(x / D), Math.floor(y / D)];
    const hit = near(`${ci}:${cj}`).find((p) => p.rings.reduce((odd, ring) => odd !== insideRing(x, y, ring), false));
    if (hit) return { code: hit.code, inside: true };
    let best = { code: '', d: Infinity };
    for (let i = ci - 1; i <= ci + 1; i += 1)
      for (let j = cj - 1; j <= cj + 1; j += 1)
        for (const p of near(`${i}:${j}`))
          for (const ring of p.rings)
            for (const [vx, vy] of ring) {
              const d = metres(x, y, vx!, vy!);
              if (d < best.d) best = { code: p.code, d };
            }
    ensure(best.d <= COAST, `(${x}, ${y}) の市区町村が決まらない: 最寄りの境界まで ${Math.round(best.d)}m`);
    return { code: best.code, inside: false };
  };
  return { polygons, locate };
}

/** 原典の区割り (2023 年) にある浜松市の旧 7 区を、いまの 3 区の境界で探す。 */
const HAMAMATSU_WARDS = ['22138', '22139', '22140'];

/**
 * 2 つ以上の市区町村にまたがる区画 (原典のコードが「31201_31329」の形) を、区画の中心がある市区町村に付ける。
 * 候補は原典のコードにある市区町村だけ。境界の無いコードが混ざるときは決めずに元のコードのまま返す。
 * 境の区画を丸ごと外すと、区画の数に対して境の長い東京 23 区などが市区町村の順位から消えるため (2026-12-27)。
 */
export async function spanningAssigner(run: Run) {
  const { polygons, locate } = await cityLocator(run);
  const known = new Set(polygons.map((p) => p.code));
  return (cell: Pick<Cell, 'city' | 'x' | 'y'>): string => {
    const codes = cell.city.split('_');
    if (codes.length === 1) return cell.city;
    const among = new Set(codes.flatMap((c) => (isFormerHamamatsuWard(c) ? HAMAMATSU_WARDS : [c])));
    return [...among].every((c) => known.has(c)) ? locate(cell.x, cell.y, among).code : cell.city;
  };
}

/** 500m 区画 (経度 1/160 度・緯度 1/240 度) の番号。中心が境界に入る区画を市区町村ごとに塗るのに使う。 */
export const HALF_LON = 160;
export const HALF_LAT = 240;
export const HALF_ROW = 1_000_000;
export const halfMeshIndex = (x: number, y: number) => Math.floor(y * HALF_LAT) * HALF_ROW + Math.floor(x * HALF_LON);

/** 中心が市区町村の境界に入る 500m 区画をすべて挙げる。人が住むかどうかに関わらない。 */
export function halfMeshesByCity(polygons: readonly CityPolygon[]) {
  const owner = new Map<number, string>();
  for (const p of polygons) fillPoints(p.rings, (index) => { if (!owner.has(index)) owner.set(index, p.code); }, HALF_LON, HALF_LAT);
  return owner;
}

/** 500m 区画の面積 (m2)。緯度で横幅が変わる分を入れる。 */
export const halfMeshArea = (centerLat: number) => (12_742_000 / 2) ** 2 * (Math.PI / 180) ** 2 * (1 / HALF_LON) * (1 / HALF_LAT) * Math.cos((centerLat * Math.PI) / 180);

