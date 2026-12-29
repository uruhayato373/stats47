/** 立体の人口・人の流れ・交通網の変化と1枚画像の入力を作る。描画は map-motion.ts から呼ぶ。 */
import fs from 'node:fs';
import path from 'node:path';
import { prefCodeFromTopoProperties, PREFECTURE_COUNT, prefectureShortName, to2DigitPrefCode } from '@stats47/area';
import { statsR2Key } from '@stats47/r2-storage/keys';
import { geoCentroid } from 'd3-geo';
import type { Feature } from 'geojson';
import { feature } from 'topojson-client';
import { topologyFeatures } from '../../../../packages/gis/src/map/geometry.mjs';
import { computeBuzzMapGeo } from '../../src/features/buzz-map/geo';
import type { FlowProps, HalfProps, NetworksProps, PeaksProps, SizesProps } from '../../src/features/sns-review/MapLab';
import { INSET } from '../../src/features/sns-review/inset';

const root = path.resolve(import.meta.dirname ?? __dirname, '../../../..');
const json = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const need = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
type Load = (key: string) => Promise<string>;
type Ratio = '916' | '45';
const STILL_INSET = { x: 56, y: 280, width: 400, height: 260 };
const topology = () => json(path.join(root, 'apps/remotion/public/prefecture.topojson'));
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * (180 / Math.PI);
/** 離島を含むと中心が本土から外れる県の、図での代わりの位置 (経度・緯度)。 */
const FLOW_SPOTS: Record<string, [number, number]> = { '47': [127.7, 26.2], '13': [139.69, 35.69] };
const CIRCLE_SPOTS: Record<string, [number, number]> = { '13': [139.6, 35.7], '14': [139.35, 35.35] };
/** 円の図で、画面の端へ寄せる県の位置 (画素)。 */
const CIRCLE_SCREEN: Record<string, [number, number]> = { '47': [90, 1190], '01': [800, 180] };
const prefCodes = Array.from({ length: PREFECTURE_COUNT }, (_, i) => to2DigitPrefCode(i + 1));

/** 県の形と、経緯度を同じ画面へ置く関数。沖縄県は別枠へ置き、小笠原などの枠外は null。 */
export function base(ratio: Ratio) {
  const insetBox = ratio === '916' ? INSET : STILL_INSET;
  const options = { ratio, level: 'pref', insetBox } as const;
  const geo = computeBuzzMapGeo(topology(), null, { ...options, type: 'A' });
  const fit = (a: [number, number], b: [number, number]) => {
    const [p, q] = computeBuzzMapGeo(topology(), null, { ...options, type: 'C', points: { p: [a, b] } }).points!;
    const kx = (q.x - p.x) / (b[0] - a[0]);
    const ky = (q.y - p.y) / (merc(b[1]) - merc(a[1]));
    return (lon: number, lat: number): [number, number] => [p.x + (lon - a[0]) * kx, p.y + (merc(lat) - merc(a[1])) * ky];
  };
  const main = fit([135, 35], [140, 40]);
  const okinawa = fit([127.5, 26.1], [128.2, 26.8]);
  const place = (lon: number, lat: number): [number, number] | null => {
    if (lon < 129.5 && lat < 28) return lon > 122 ? okinawa(lon, lat) : null;
    return lat < 30 ? null : main(lon, lat);
  };
  const shapes = [...geo.mainland, ...(geo.inset ?? [])];
  return { prefs: shapes.map((p) => p.d), land: shapes.map((p) => ({ code: to2DigitPrefCode(p.code), d: p.d })), place };
}

type Cell = { w: number; s: number; e: number; n: number; now: number; next: number };
let cellCache: Promise<{ cells: Cell[]; byPref: Map<string, number> }> | null = null;
/** 全国の1km区画。県境の区画は県ごとに分かれているので足し合わせる。 */
function population(load: Load) {
  return (cellCache ??= (async () => {
    const files = await Promise.all(prefCodes.map((c) => load('app/geo/population-flood-risk/pref/' + c + '.json')));
    const cells = new Map<string, Cell>();
    const byPref = new Map<string, number>();
    files.forEach((file, i) => {
      for (const [id, w, s, e, n, now, next] of json(file).meshes as [string, number, number, number, number, number, number][]) {
        const cell = cells.get(id) ?? { w: w / 1e6, s: s / 1e6, e: e / 1e6, n: n / 1e6, now: 0, next: 0 };
        cell.now += now;
        cell.next += next;
        cells.set(id, cell);
        byPref.set(prefCodes[i], (byPref.get(prefCodes[i]) ?? 0) + now);
      }
    });
    const total = [...cells.values()].reduce((s, c) => s + c.now, 0);
    // 2020年国勢調査の確定値。
    need(Math.abs(total - 126146099) < 10, '全国の人口が国勢調査と違います ' + total);
    return { cells: [...cells.values()], byPref };
  })());
}

export async function peaks(load: Load): Promise<PeaksProps> {
  const { cells } = await population(load);
  // 沖縄県は九州の北西の海へ移す。
  const SHIFT = [5.5, 12.5];
  const place = (lon: number, lat: number, moved: boolean) => [lon + (moved ? SHIFT[0] : 0) - 136.9, -(merc(lat + (moved ? SHIFT[1] : 0)) - merc(36.9))];
  const values: number[] = [];
  let count = 0;
  let emptied = 0;
  for (const c of cells) {
    need(c.now > 0, '2020年に人がいない区画');
    count++;
    if (c.next === 0) emptied++;
    const lon = (c.w + c.e) / 2;
    const lat = (c.s + c.n) / 2;
    const okinawa = lon < 129.5 && lat < 27.2;
    if (!okinawa && lat < 28 && lon > 130) continue;
    values.push(...place(lon, lat, okinawa), c.now, c.next);
  }
  return {
    cells: Buffer.from(new Float32Array(values).buffer).toString('base64'), count, emptied,
    inset: [place(122.6, 23.8, true), place(127.6, 23.8, true), place(129, 25.4, true), place(129, 27.4, true)],
  };
}

export async function half(load: Load): Promise<HalfProps> {
  const { cells } = await population(load);
  const { prefs, place } = base('45');
  const total = cells.reduce((s, c) => s + c.now, 0);
  let people = 0;
  let area = 0;
  const d = { half: '', rest: '' };
  for (const c of [...cells].sort((a, b) => b.now - a.now)) {
    const dense = people < total / 2;
    people += c.now;
    if (dense) area += (c.e - c.w) * 111.32 * Math.cos((c.s * Math.PI) / 180) * (c.n - c.s) * 110.95;
    const a = place(c.w, c.n);
    const b = place(c.e, c.s);
    if (a && b) d[dense ? 'half' : 'rest'] += 'M' + a.map((v) => v.toFixed(2)).join(' ') + 'H' + (b[0] + 0.15).toFixed(2) + 'V' + (b[1] + 0.15).toFixed(2) + 'H' + a[0].toFixed(2) + 'Z';
  }
  // 国土面積は国土地理院の全国都道府県市区町村別面積調 (約37.8万km²)。
  return { prefs, ...d, areaShare: Math.round((area / 377975) * 1000) / 10 };
}

let centres: Map<string, [number, number]> | null = null;
/** 県の動きの起点。沖縄県は島が離れているので那覇市、東京都は島しょ部を除くため都庁の位置を使う。 */
export function spotOf(place: ReturnType<typeof base>['place'], code: string) {
  centres ??= new Map((topologyFeatures(topology()).features as Feature[]).map((f) => [prefCodeFromTopoProperties(f.properties)!, geoCentroid(f)]));
  const [lon, lat] = FLOW_SPOTS[code] ?? centres.get(code)!;
  const p = place(lon, lat);
  need(p, '位置 ' + code);
  return { x: p![0], y: p![1] };
}

export async function flow(load: Load, code: string): Promise<FlowProps> {
  const data = json(await load('app/migration-flow/' + code + '.json'));
  const sum = (k: 'inflow' | 'outflow') => data.partners.reduce((s: number, p: Record<string, number>) => s + p[k], 0);
  need(data.partners.length === PREFECTURE_COUNT - 1 && sum('inflow') === data.totals.inflow && sum('outflow') === data.totals.outflow, '移動数の合計');
  const { prefs, place } = base('916');
  const at = (code: string) => spotOf(place, code);
  return {
    prefs, year: data.year, inflow: data.totals.inflow, outflow: data.totals.outflow, name: data.focusName, tokyo: at(code),
    // 点の数が県の大きさによらず見やすい量になるよう、1点の人数を変える。
    perDot: ([5, 10, 20, 50].find((v) => (data.totals.inflow + data.totals.outflow) / v < 6500) ?? 100),
    partners: data.partners.map((p: { code: string; name: string; inflow: number; outflow: number }) => ({ name: p.name, inflow: p.inflow, outflow: p.outflow, ...at(p.code) })),
  };
}

type Props = { s: number; e: number; k: string; y: number };
async function networks(load: Load, ratio: Ratio): Promise<NetworksProps> {
  const { prefs, place } = base(ratio);
  const read = async (name: string) => {
    const dir = 'app/geo/history/' + name + '/';
    const [topo, summary, manifest] = await Promise.all(['national.topojson', 'summary.json', 'manifest.json'].map((f) => load(dir + f)));
    void manifest;
    const t = json(topo);
    const lines = (layer: string) =>
      (feature(t, t.objects[layer]) as unknown as { features: { properties: Props; geometry: { coordinates: [number, number][] } }[] }).features.map(({ properties, geometry }) => {
        const points = geometry.coordinates.map(([lon, lat]) => place(lon, lat)).filter((p) => p !== null);
        return { ...properties, d: points.length > 1 ? 'M' + points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') : '' };
      }).filter((l) => l.d);
    return { lines, summary: json(summary) };
  };
  const [rail, road] = await Promise.all([read('railway'), read('expressway')]);
  const strip = (l: { d: string; s: number; e: number }) => ({ d: l.d, s: l.s, e: l.e });
  const railKm = rail.summary.national.total as number[];
  need(Math.abs(railKm.at(-1)! / railKm[0] - 1) < 0.03, '線路の長さがほぼ同じという結論に合いません');
  const roadKm = new Map<number, number>(road.summary.years.map((y: number, i: number) => [y, road.summary.national.total[i]]));
  return {
    prefs, rail: rail.lines('lines').map(strip), road: road.lines('lines').map(strip),
    closed: rail.lines('events').filter((l) => l.k === 'close' || l.k === 'shorten').map((l) => ({ d: l.d, y: l.y })),
    km: rail.summary.years.map((year: number, i: number) => ({ year, rail: rail.summary.national.total[i], road: roadKm.get(year) ?? 0 })),
  };
}
export const networksVideo = (load: Load) => networks(load, '916');
export const gone = (load: Load) => networks(load, '45');

export async function sizes(load: Load): Promise<SizesProps> {
  const { byPref } = await population(load);
  const rows = json(await load('app/geo/population-flood-risk/item.json')).rows as { areaCode: string; areaName: string; values: { populationChangeRate: number } }[];
  need(rows.length === PREFECTURE_COUNT && rows.filter((r) => r.values.populationChangeRate > 0).length === 1, '増える都道府県は1つ');
  const { place } = base('45');
  const centres = new Map((topologyFeatures(topology()).features as Feature[]).map((f) => [prefCodeFromTopoProperties(f.properties)!, geoCentroid(f)]));
  const circles = rows.map((r) => {
    const code = to2DigitPrefCode(r.areaCode);
    const [lon, lat] = CIRCLE_SPOTS[code] ?? centres.get(code)!;
    const [x, y] = CIRCLE_SCREEN[code] ?? place(lon, lat)!;
    return { name: prefectureShortName(r.areaName), x, y, homeX: x, homeY: y, r: 0.0325 * Math.sqrt(byPref.get(code)!), change: r.values.populationChangeRate };
  });
  pack(circles);
  const at = (n: string) => circles.find((v) => v.name === n)!;
  need(at('北海道').y + 60 < at('青森').y && at('千葉').x > at('東京').x && at('埼玉').y < at('東京').y && at('神奈川').y > at('東京').y && at('大阪').x < at('愛知').x && at('愛知').x < at('静岡').x && at('静岡').x < at('神奈川').x, '県の並びが実際の位置と違います');
  return { circles: circles.map(({ name, x, y, r, change }) => ({ name, x, y, r, change })) };
}
type Circle = { name: string; x: number; y: number; homeX: number; homeY: number; r: number; change: number };
function pack(circles: Circle[]) {
  // 小さい円から少しずつ膨らませ、重なった分だけ動かす。はじめから実寸で押し離すと隣の県を飛び越えてしまう。
  const near = circles.flatMap((a, i) => circles.slice(0, i).map((b) => {
    const gap = Math.hypot(a.homeX - b.homeX, a.homeY - b.homeY);
    return { a, b, gap, ux: (a.homeX - b.homeX) / gap, uy: (a.homeY - b.homeY) / gap };
  })).filter((v) => v.gap < 75);
  const north = circles.find((v) => v.name === '北海道')!;
  const STEPS = 6000;
  for (let step = 0; step < STEPS; step++) {
    const grow = Math.min(1, 0.1 + (step / STEPS) * 1.2);
    for (const a of circles) {
      a.x += (a.homeX - a.x) * 0.002;
      a.y += (a.homeY - a.y) * 0.002;
    }
    // 近い県どうしの向きを保つ: 円が接する距離で、実際の方角に並ぶ位置へ寄せる。
    for (const { a, b, ux, uy } of near) {
      const reach = (a.r + b.r) * grow + 3;
      const mx = (a.x - b.x - ux * reach) * 0.04;
      const my = (a.y - b.y - uy * reach) * 0.04;
      a.x -= mx; a.y -= my;
      b.x += mx; b.y += my;
    }
    for (let round = 0; round < 4; round++) {
      for (let i = 0; i < circles.length; i++)
        for (let j = 0; j < i; j++) {
          const [a, b] = [circles[i], circles[j]];
          const dx = a.x - b.x || 0.01;
          const dy = a.y - b.y;
          const gap = Math.hypot(dx, dy);
          const push = ((a.r + b.r) * grow + 3 - gap) / 2;
          if (push <= 0) continue;
          a.x += (dx / gap) * push; a.y += (dy / gap) * push;
          b.x -= (dx / gap) * push; b.y -= (dy / gap) * push;
        }
      for (const a of circles) {
        a.x = Math.min(1070 - a.r, Math.max(10 + a.r, a.x));
        // 北海道を最上段に置き、ほかの県はその下に収める。
        a.y = a === north ? 250 + a.r : Math.min(1225 - a.r, Math.max(256 + 2 * north.r + a.r, a.y));
      }
    }
  }
}

/** 人口以外の大きさで描く日本。上位5県を金色にする。 */
const SIZE_THEMES: Record<string, { key: string; title: string; note: string }> = {
  farm: { key: 'agricultural-output', title: '農業産出額', note: '農林水産省「生産農業所得統計」' },
  factory: { key: 'manufacturing-shipment-amount', title: '製造品出荷額', note: 'e-Stat「社会・人口統計体系」' },
  visitor: { key: 'foreign-actual-overnight-guests', title: '外国人の宿泊者数', note: 'e-Stat「社会・人口統計体系」' },
  baby: { key: 'births', title: '赤ちゃんの数', note: '厚生労働省「人口動態統計」' },
  forest: { key: 'forest-area', title: '森林の広さ', note: 'e-Stat「社会・人口統計体系」' },
  fish: { key: 'marine-fishery-output-value', title: '海の漁業産出額', note: 'e-Stat「社会・人口統計体系」' },
};
export const SIZE_KEYS = Object.keys(SIZE_THEMES);
export async function sizesOf(load: Load, id: string): Promise<SizesProps> {
  const theme = SIZE_THEMES[id];
  const all = json(await load(statsR2Key(theme.key, 'prefecture'))).rows as { areaCode: string; areaName: string; yearCode: string; value: number | null }[];
  const year = all.reduce((m, r) => (r.yearCode > m ? r.yearCode : m), '');
  const rows = all.filter((r) => r.yearCode === year && (r.value ?? 0) > 0).sort((a, b) => b.value! - a.value!);
  const total = rows.reduce((s, r) => s + r.value!, 0);
  const { place } = base('45');
  const centres = new Map((topologyFeatures(topology()).features as Feature[]).map((f) => [prefCodeFromTopoProperties(f.properties)!, geoCentroid(f)]));
  const circles = rows.map((r, i) => {
    const code = to2DigitPrefCode(r.areaCode);
    const [lon, lat] = CIRCLE_SPOTS[code] ?? centres.get(code)!;
    const [x, y] = CIRCLE_SCREEN[code] ?? place(lon, lat)!;
    return { name: prefectureShortName(r.areaName), x, y, homeX: x, homeY: y, r: 345 * Math.sqrt(r.value! / total), change: i < 5 ? 1 : -20 };
  });
  pack(circles);
  return {
    circles: circles.map(({ name, x, y, r, change }) => ({ name, x, y, r, change })),
    theme: { title: theme.title, first: rows[0].areaName, share: Math.round((rows[0].value! / total) * 100), note: year.slice(0, 4) + '年　' + theme.note, missing: PREFECTURE_COUNT - rows.length },
  };
}
