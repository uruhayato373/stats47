/** 県ごとの人口の半分・地方別の交通網・100人の村の題材違い・立体の地形の入力を作る。描画は map-motion.ts から呼ぶ。 */
import fs from 'node:fs';
import path from 'node:path';
import { isOkinawaAreaCode, prefCodeFromTopoProperties, PREFECTURE_COUNT, to5DigitPrefCode } from '@stats47/area';
import { statsR2Key } from '@stats47/r2-storage/keys';
import { geoPath } from 'd3-geo';
import type { Feature } from 'geojson';
import sharp from 'sharp';
import { fittedMercator, topologyFeatures } from '../../../../packages/gis/src/map/geometry.mjs';
import { PREFECTURES } from '../../../ges/data/prefectures';
import type { DenseProps, HundredProps, TerrainProps } from '../../src/features/sns-review/MapExpand';
import type { NetworksProps } from '../../src/features/sns-review/MapLab';
import { cities, codeOf, codesOf, FRAME, meshFile, PREF_NAMES, railLines, REGION_PREFS, ringsOf } from './map-lab2';

const HOKKAIDO = '01';
const NAGANO = '20';

const root = path.resolve(import.meta.dirname ?? __dirname, '../../../..');
const json = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const need = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
type Load = (key: string) => Promise<string>;
type Pt = [number, number];
type Row = { areaCode: string; yearCode: string; value: number | null };
const rowsOf = async (load: Load, key: string) => json(await load(statsR2Key(key, 'prefecture'))).rows as Row[];

/* ---- 県の人口の半分が住む場所 ---- */
export async function dense(load: Load, code: string): Promise<DenseProps> {
  const meshes = (await meshFile(load, code)).sort((a, b) => b[5] - a[5]);
  const keep = FRAME[code]?.keep ?? (() => true);
  const shapes = cities().filter((f) => codeOf(f).startsWith(code))
    .map((f) => ({ ...f, geometry: { type: 'MultiPolygon', coordinates: ringsOf(f).filter((p) => p[0].every((c) => keep(...c))) } }) as Feature)
    .filter((f) => ringsOf(f).length);
  const projection = fittedMercator([[60, 270], [1020, 1150]], { type: 'FeatureCollection', features: shapes } as never);
  const total = meshes.reduce((s, m) => s + m[5], 0);
  const d = { half: '', rest: '' };
  let people = 0;
  let area = 0;
  for (const [, w, s, e, n, now] of meshes) {
    const isHalf = people < total / 2;
    people += now;
    if (isHalf) area += ((e - w) / 1e6) * 111.32 * Math.cos((s / 1e6) * (Math.PI / 180)) * ((n - s) / 1e6) * 110.95;
    if (!keep(w / 1e6, s / 1e6)) continue;
    const [x0, y0] = projection([w / 1e6, n / 1e6])!;
    const [x1, y1] = projection([e / 1e6, s / 1e6])!;
    d[isHalf ? 'half' : 'rest'] += 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'H' + (x1 + 0.2).toFixed(1) + 'V' + (y1 + 0.2).toFixed(1) + 'H' + x0.toFixed(1) + 'Z';
  }
  const rows = (await rowsOf(load, 'total-area-excluding-northern-territories-and-takeshima')).filter((r) => r.areaCode === to5DigitPrefCode(code));
  const hectares = rows.reduce((m, r) => (r.yearCode > m.yearCode ? r : m)).value!;
  const line = geoPath(projection);
  return { name: PREF_NAMES().get(code)!, land: shapes.map((f) => line(f) ?? ''), ...d, areaShare: Math.round((area / (hectares / 100)) * 1000) / 10, omitted: code === HOKKAIDO ? '' : FRAME[code]?.note.replace('は省略', 'は図から省略') ?? '' };
}

/* ---- 地方ごとの鉄道と高速道路 ---- */
export async function networksRegion(load: Load, key: string): Promise<NetworksProps> {
  const [, name, a, b] = REGION_PREFS.find((r) => r[0] === key)!;
  const codes = codesOf(a, b).filter((c) => !isOkinawaAreaCode(c));
  const keep = ([lon, lat]: Pt) => !(lat < 31 || lat > 45.6 || (key === 'chugoku' && lat > 35.95) || (key === 'kyushu' && (lat > 34.05 || lon < 129.3)) || (key === 'kanto' && lat < 34.85) || (key === 'hokkaido' && lon > 145.9));
  const shapes = (topologyFeatures(json(path.join(root, 'apps/remotion/public/prefecture.topojson'))).features as Feature[])
    .filter((f) => codes.includes(prefCodeFromTopoProperties(f.properties)!))
    .map((f) => ({ ...f, geometry: { type: 'MultiPolygon', coordinates: ringsOf(f).filter((p) => keep(p[0][0])) } }) as Feature);
  need(shapes.length === codes.length, name + ' の県の数');
  const projection = fittedMercator([[50, 480], [1030, 1440]], { type: 'FeatureCollection', features: shapes } as never);
  const d = (points: Pt[]) => 'M' + points.map((p) => projection(p)!.map((v) => v.toFixed(1)).join(' ')).join('L');
  const read = async (network: string) => {
    const topos = (await Promise.all(codes.map((c) => load('app/geo/history/' + network + '/pref/' + c + '.topojson')))).map(json);
    const summary = json(await load('app/geo/history/' + network + '/summary.json'));
    const region = (key === 'hokkaido' ? summary.prefectures['01'] : summary.regions[key]).total as number[];
    // 図から外す沖縄県は、長さからも引く。
    const okinawa = summary.prefectures['47'].total as number[];
    const km = region.map((v, i) => v - (key === 'kyushu' ? okinawa[i] : 0));
    return { lines: topos.flatMap((t) => railLines(t, 'lines')), events: topos.flatMap((t) => (t.objects.events ? railLines(t, 'events') : [])), km: new Map<number, number>(summary.years.map((y: number, i: number) => [y, km[i]])) };
  };
  const [rail, road] = await Promise.all([read('railway'), read('expressway')]);
  const strip = (l: { points: Pt[]; s: number; e: number }) => ({ d: d(l.points), s: l.s, e: l.e });
  return {
    name, prefs: shapes.map((f) => geoPath(projection)(f) ?? ''), rail: rail.lines.map(strip), road: road.lines.map(strip),
    closed: rail.events.filter((l) => l.k === 'close' || l.k === 'shorten').map((l) => ({ d: d(l.points), y: l.y })),
    km: [...rail.km].map(([year, v]) => ({ year, rail: v, road: road.km.get(year) ?? 0 })),
  };
}

/* ---- 100人の村の題材違い ---- */
type Theme = { groups: string[]; from: string; to: string; read: (load: Load, year: string) => Promise<number[]>; hook: [string, string]; unit: string; now: [number, string, string]; note: string };
const national = async (load: Load, key: string, year: string) => {
  const rows = (await rowsOf(load, key)).filter((r) => r.yearCode === year && r.value !== null);
  need(rows.length === PREFECTURE_COUNT, key + ' ' + year + ' の県の数 ' + rows.length);
  return rows;
};
const sum = async (load: Load, key: string, year: string) => (await national(load, key, year)).reduce((s, r) => s + r.value!, 0);
const THEMES: Record<string, Theme> = {
  age: {
    groups: ['0〜14歳', '15〜64歳', '65歳以上'], from: '1980', to: '2024', hook: ['もし日本が', '100人の村だったら'], unit: '人', now: [2, '65歳以上は', ''], note: 'e-Stat「社会・人口統計体系」',
    read: async (load, year) => {
      const [young, old, people] = await Promise.all(['theme-age-composition-young-population', 'theme-age-composition-elderly-population', 'total-population'].map((k) => national(load, k, year)));
      const [a, b, all] = [young, old, people].map((rows) => rows.reduce((s, r) => s + r.value!, 0));
      return [a, all - a - b, b];
    },
  },
  work: {
    groups: ['農林漁業', '工業など', 'サービス'], from: '1980', to: '2020', hook: ['日本の働く人を', '100人にすると'], unit: '人', now: [0, '農林漁業の人は', ''], note: '総務省「国勢調査」　工業などは鉱業・建設業を含む',
    read: (load, year) => Promise.all(['primary', 'secondary', 'tertiary'].map((k) => sum(load, k + '-industry-workers', year))),
  },
  home: {
    groups: ['一人暮らし', '核家族', 'その他'], from: '1980', to: '2020', hook: ['日本の世帯を', '100軒にすると'], unit: '軒', now: [0, '一人暮らしは', ''], note: '総務省「国勢調査」',
    read: async (load, year) => {
      const [single, nuclear, all] = await Promise.all([sum(load, 'single-person-households', year), sum(load, 'nuclear-family-household-count', year), sum(load, 'general-households', year)]);
      // 一般世帯数は万世帯で入っている。
      return [single, nuclear, all * 1e4 - single - nuclear];
    },
  },
  commute: {
    groups: ['車', '電車', '自転車', '徒歩', 'バス', 'バイク', 'その他'], from: '2020', to: '2020', hook: ['通勤・通学する人を', '100人にすると'], unit: '人', now: [0, '車だけで通う人は', ''], note: '総務省「国勢調査」2020年　その他は2種類以上の利用などを含む',
    read: async (load, year) => {
      const modes = await Promise.all(['commute-by-car', 'commute-by-train', 'commute-by-bicycle', 'commute-on-foot', 'commute-by-bus', 'commute-by-motorcycle'].map((k) => sum(load, k, year)));
      const [all, two, three] = await Promise.all([sum(load, 'commuters-total', year), sum(load, 'commuters-using-two-modes', year), sum(load, 'commuters-using-three-plus-modes', year)]);
      const known = modes.reduce((s, v) => s + v, 0);
      // 各手段の値が「その手段だけの人」であること。重なっていれば合計が総数を超える。
      need(known + two + three <= all && known + two + three > all * 0.9, '通勤手段の合計 ' + [known, two, three, all]);
      return [...modes, all - known];
    },
  },
};
export const HUNDRED_KEYS = Object.keys(THEMES);
export async function hundred(load: Load, id: string): Promise<HundredProps> {
  const theme = THEMES[id];
  // 端数は大きい順に配り、合計を100に合わせる。
  const share = (values: number[]) => {
    const total = values.reduce((s, v) => s + v, 0);
    const raw = values.map((v) => (v / total) * 100);
    need(raw.every((v) => v >= 0), id + ' に負の値');
    const out = raw.map(Math.floor);
    raw.map((v, i) => [v % 1, i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - out.reduce((s, v) => s + v, 0)).forEach(([, i]) => out[i]++);
    return out;
  };
  const [a, b] = [share(await theme.read(load, theme.from)), share(await theme.read(load, theme.to))];
  return { groups: theme.groups.map((name, i) => ({ name, a: a[i], b: b[i] })), from: theme.from, to: theme.to, hook: theme.hook, unit: theme.unit, focus: theme.now[0], focusLabel: theme.now[1], note: theme.note };
}

/* ---- 立体の地形: 国土地理院の標高と写真を組み合わせる ---- */
/** peak は地理院などが公表する山頂の標高。標高タイルの最大値と合うことを確かめる。 */
const PEAKS: Record<string, { name: string; lon: number; lat: number; span: number; peak: number; top: string }> = {
  fuji: { name: '富士山', lon: 138.7274, lat: 35.3606, span: 22, peak: 3776, top: '山頂' },
  sakurajima: { name: '桜島', lon: 130.657, lat: 31.593, span: 15, peak: 1117, top: '最も高い所' },
  aso: { name: '阿蘇', lon: 131.087, lat: 32.888, span: 26, peak: 1592, top: '最も高い所' },
  tateyama: { name: '立山', lon: 137.62, lat: 36.573, span: 15, peak: 3015, top: '最も高い所' },
  hotaka: { name: '穂高連峰', lon: 137.648, lat: 36.289, span: 13, peak: 3190, top: '最も高い所' },
  rishiri: { name: '利尻山', lon: 141.242, lat: 45.179, span: 19, peak: 1721, top: '山頂' },
  chokai: { name: '鳥海山', lon: 140.049, lat: 39.099, span: 18, peak: 2236, top: '山頂' },
  daisen: { name: '大山', lon: 133.546, lat: 35.371, span: 14, peak: 1729, top: '最も高い所' },
};
const CAPITALS = PREFECTURES.map((p) => 'pref' + p.code);
export const TERRAIN_KEYS = [...Object.keys(PEAKS), ...CAPITALS];
const worldX = (lon: number) => (lon + 180) / 360;
const worldY = (lat: number) => 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI);
async function tile(cache: string, layer: string, ext: string, z: number, x: number, y: number) {
  const file = path.join(cache, 'gsi', layer + '-' + z + '-' + x + '-' + y + '.' + ext);
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const res = await fetch(`https://cyberjapandata.gsi.go.jp/xyz/${layer}/${z}/${x}/${y}.${ext}`);
  if (res.status === 404) return null; // 海の上
  need(res.ok, '地理院タイル HTTP ' + res.status);
  const body = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
  return body;
}
/** 中心から half の範囲 (世界座標) を覆うタイルをつなぎ、size 四方へそろえる。 */
async function sheet(cache: string, layer: string, ext: string, z: number, cx: number, cy: number, half: number, background: string) {
  const n = 2 ** z;
  const [x0, x1, y0, y1] = [cx - half, cx + half, cy - half, cy + half].map((v) => Math.floor(v * n));
  const jobs: Pt[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) jobs.push([x, y]);
  const parts: { input: Buffer; left: number; top: number }[] = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let j = jobs.pop(); j; j = jobs.pop()) {
      const input = await tile(cache, layer, ext, z, j[0], j[1]);
      if (input) parts.push({ input, left: (j[0] - x0) * 256, top: (j[1] - y0) * 256 });
    }
  }));
  const all = await sharp({ create: { width: (x1 - x0 + 1) * 256, height: (y1 - y0 + 1) * 256, channels: 3, background } }).composite(parts).removeAlpha().png().toBuffer();
  const size = Math.round(half * 2 * n * 256);
  return sharp(all).extract({ left: Math.round((cx - half) * n * 256 - x0 * 256), top: Math.round((cy - half) * n * 256 - y0 * 256), width: size, height: size }).png().toBuffer();
}
async function heights(cache: string, z: number, cx: number, cy: number, half: number) {
  const { data, info } = await sharp(await sheet(cache, 'dem_png', 'png', z, cx, cy, half, '#800000')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // 標高タイルの色の読み方: x = 65536R + 256G + B、単位 1cm。2^23 は値なし。
  return { size: info.width, values: Float32Array.from({ length: info.width * info.height }, (_, i) => {
    const x = data[i * 3] * 65536 + data[i * 3 + 1] * 256 + data[i * 3 + 2];
    return x === 8388608 ? 0 : (x < 8388608 ? x : x - 16777216) * 0.01;
  }) };
}
let capitalCache: Promise<Map<string, number>> | null = null;
/** 47都道府県の県庁の標高。 */
const capitalHeights = (cache: string) => (capitalCache ??= (async () => {
  const out = new Map<string, number>();
  for (const p of PREFECTURES) {
    const { size, values } = await heights(cache, 14, worldX(p.lng), worldY(p.lat), 4 / 2 ** 14 / 256);
    // 県庁を囲む約60m四方の中央値。建物や道路の段差に左右されにくくする。
    out.set(p.code, [...values].sort((a, b) => a - b)[Math.floor((size * size) / 2)]);
  }
  const first = [...out].sort((a, b) => b[1] - a[1])[0];
  need(first[0] === NAGANO && Math.abs(first[1] - 371) < 6, '最も高い県庁は長野県 (371m) のはずです ' + first);
  return out;
})());
export async function terrain(cache: string, id: string): Promise<TerrainProps> {
  const pref = id.startsWith('pref') ? PREFECTURES.find((p) => 'pref' + p.code === id)! : null;
  const spec = pref ? { name: pref.name, lon: pref.lng, lat: pref.lat, span: 15 } : PEAKS[id];
  const [cx, cy] = [worldX(spec.lon), worldY(spec.lat)];
  const circle = 40075 * Math.cos((spec.lat * Math.PI) / 180);
  const half = spec.span / circle / 2;
  const [ground, photo] = await Promise.all([heights(cache, 12, cx, cy, half), sheet(cache, 'seamlessphoto', 'jpg', 14, cx, cy, half, '#0b2a4a')]);
  const max = ground.values.reduce((m, v) => Math.max(m, v), 0);
  if (!pref) need(Math.abs(max - PEAKS[id].peak) < 45, spec.name + ' の最高点 ' + max);
  // 写真の無い海は真っ黒で入っているので、海の色で埋める。
  const filled = await sharp(photo).resize(2048, 2048).removeAlpha().raw().toBuffer();
  for (let i = 0; i < filled.length; i += 3) if (filled[i] + filled[i + 1] + filled[i + 2] < 14) filled.set([28, 74, 120], i);
  let rank = 0;
  let height = pref ? 0 : PEAKS[id].peak;
  if (pref) {
    const all = await capitalHeights(cache);
    height = Math.max(0, Math.round(all.get(pref.code)!));
    rank = [...all.values()].filter((v) => Math.round(v) > height).length + 1;
  }
  return {
    name: spec.name, isPref: !!pref, height, rank, top: pref ? '' : PEAKS[id].top, spanKm: spec.span, size: ground.size,
    stretch: pref ? 2 : 1.5, centre: ground.values[Math.floor(ground.size / 2) * ground.size + Math.floor(ground.size / 2)], max,
    heights: Buffer.from(Int16Array.from(ground.values, (v) => Math.round(v)).buffer).toString('base64'),
    photo: 'data:image/jpeg;base64,' + (await sharp(filled, { raw: { width: 2048, height: 2048, channels: 3 } }).jpeg({ quality: 86 }).toBuffer()).toString('base64'),
  };
}
