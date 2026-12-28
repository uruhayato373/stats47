/** 都道府県版の立体人口・駅・県の対決・100人の村・空撮・地方別の廃線の入力を作る。描画は map-motion.ts から呼ぶ。 */
import fs from 'node:fs';
import path from 'node:path';
import { cityCodeFromTopoProperties, isOkinawaAreaCode, prefCodeFromTopoProperties, prefectureShortName, to2DigitPrefCode, to5DigitPrefCode } from '@stats47/area';
import { statsR2Key } from '@stats47/r2-storage/keys';
import { geoCentroid, geoPath } from 'd3-geo';
import type { Feature } from 'geojson';
import sharp from 'sharp';
import { feature } from 'topojson-client';
import { fittedMercator, topologyFeatures } from '../../../../packages/gis/src/map/geometry.mjs';
import type { AerialProps, LocalProps, RegionProps, StationsProps, VersusProps, VillageProps } from '../../src/features/sns-review/MapLab2';

const root = path.resolve(import.meta.dirname ?? __dirname, '../../../..');
const json = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const need = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
type Load = (key: string) => Promise<string>;
type Pt = [number, number];
type Mesh = [string, number, number, number, number, number, number];
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * (180 / Math.PI);
let cityCache: Feature[] | null = null;
export const cities = () => (cityCache ??= topologyFeatures(json(path.join(root, 'apps/web/public/municipalities.topojson'))).features as Feature[]);
export const codeOf = (f: Feature) => cityCodeFromTopoProperties(f.properties) ?? '';
export const ringsOf = (f: Feature) => {
  const g = f.geometry as unknown as { type: string; coordinates: Pt[][] | Pt[][][] };
  return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as Pt[][][];
};
export const PREF_NAMES = () => new Map((json(path.join(root, 'apps/remotion/public/migration-flow/13.json')).partners as { code: string; name: string }[]).map((p) => [p.code, p.name] as const).concat([['13', '東京都']]));
export const meshFile = (load: Load, code: string) => load('app/geo/population-flood-risk/pref/' + code + '.json').then((f) => json(f).meshes as Mesh[]);

/** 離れた島は同じ画面に入らないので図から外す。割合と人口は県全体で数える。 */
export const FRAME: Record<string, { keep: (lon: number, lat: number) => boolean; note: string }> = {
  '13': { keep: (_, lat) => lat > 35.4, note: '　島しょ部は省略' },
  '46': { keep: (_, lat) => lat > 30.1, note: '　奄美などは省略' },
  '47': { keep: (lon) => lon > 126.5 && lon < 129, note: '　先島・大東は省略' },
  '01': { keep: (lon) => lon < 145.9, note: '　北方領土は値なし' },
  '42': { keep: (lon) => lon > 128.5, note: '' },
};
export async function local(load: Load, code: string): Promise<LocalProps> {
  const meshes = await meshFile(load, code);
  const frame = FRAME[code] ?? { keep: () => true, note: '' };
  const shown = meshes.filter((m) => frame.keep(m[1] / 1e6, m[2] / 1e6));
  const xs = shown.flatMap((m) => [m[1] / 1e6, m[3] / 1e6]);
  const ys = shown.flatMap((m) => [merc(m[2] / 1e6), merc(m[4] / 1e6)]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.max(x1 - x0, y1 - y0);
  const at = (lon: number, lat: number): Pt => [(lon - (x0 + x1) / 2) / span, -(merc(lat) - (y0 + y1) / 2) / span];
  const values = shown.flatMap((m) => [...at((m[1] + m[3]) / 2e6, (m[2] + m[4]) / 2e6), m[5], m[6]]);
  // 左右18度まで回しても横幅に収まり、上の見出しと下の注記に掛からない大きさ。
  const [w, h] = [(x1 - x0) / span, (y1 - y0) / span];
  const rad = (18 * Math.PI) / 180;
  const fit = Math.min(980 / (w * Math.cos(rad) + h * Math.sin(rad)), 760 / ((w * Math.sin(rad) + h * Math.cos(rad)) * 0.72));
  const borders = cities().filter((f) => codeOf(f).startsWith(code)).flatMap(ringsOf)
    .filter((p) => p[0].every(([lon, lat]) => frame.keep(lon, lat)))
    .map((p) => p[0].map(([lon, lat]) => at(lon, lat).map((v) => Math.round(v * 1e4) / 1e4)));
  const sum = (k: 5 | 6) => meshes.reduce((s, m) => s + m[k], 0);
  return {
    name: PREF_NAMES().get(code)!, cells: Buffer.from(new Float32Array(values).buffer).toString('base64'),
    size: [(shown[0][3] - shown[0][1]) / 1e6 / span, (merc(shown[0][4] / 1e6) - merc(shown[0][2] / 1e6)) / span],
    borders, fit, now: sum(5), next: sum(6), share: Math.round((meshes.filter((m) => m[6] === 0).length / meshes.length) * 100), omitted: frame.note,
  };
}

const STATIONS: Record<string, { area: string; where: string; codes: string[]; lon: number; lat: number; span: number }> = {
  tokyo: { area: '首都圏', where: '1都3県', codes: ['11', '12', '13', '14'], lon: 139.72, lat: 35.67, span: 1.05 },
  kansai: { area: '関西', where: '2府4県', codes: ['25', '26', '27', '28', '29', '30'], lon: 135.47, lat: 34.75, span: 1.05 },
  chukyo: { area: '名古屋圏', where: '愛知・岐阜・三重', codes: ['21', '23', '24'], lon: 136.95, lat: 35.1, span: 1 },
  fukuoka: { area: '福岡', where: '福岡県', codes: ['40'], lon: 130.63, lat: 33.6, span: 1 },
  sapporo: { area: '札幌圏', where: '北海道の札幌周辺', codes: ['01'], lon: 141.4, lat: 43.1, span: 0.95 },
  sendai: { area: '仙台圏', where: '宮城県', codes: ['04'], lon: 140.9, lat: 38.25, span: 0.95 },
  hiroshima: { area: '広島', where: '広島県', codes: ['34'], lon: 132.6, lat: 34.45, span: 1.05 },
};
export const STATION_KEYS = Object.keys(STATIONS);
export async function stations(id: string): Promise<StationsProps> {
  const { area, where, codes, lon: lon0, lat: lat0, span } = STATIONS[id];
  const years = Array.from({ length: 13 }, (_, i) => 2011 + i);
  const rows = codes.flatMap((c) => json(path.join(root, 'apps/remotion/public/station-passengers/' + c + '.json')).stations as { name: string; lat: number; lon: number; counts: Record<string, number | null> }[])
    .map((s) => ({ ...s, v: years.map((y) => s.counts[y] ?? 0) })).filter((s) => s.v.every((v) => v > 0)).sort((a, b) => b.v[8] - a.v[8]);
  const at = (lon: number, lat: number): Pt => [(lon - lon0) / span, -(merc(lat) - merc(lat0)) / span];
  const near = ([lon, lat]: Pt) => lon > lon0 - span * 0.65 && lon < lon0 + span * 0.7 && lat > lat0 - span * 0.55 && lat < lat0 + span * 0.55;
  const borders = cities().filter((f) => codes.includes(to2DigitPrefCode(codeOf(f))) && near(geoCentroid(f))).flatMap(ringsOf).map((p) => p[0].map(([lon, lat]) => at(lon, lat).map((v) => Math.round(v * 1e4) / 1e4)));
  const list = rows.filter((s) => near([s.lon, s.lat])).map((s) => { const [x, y] = at(s.lon, s.lat); return { x, y, v: s.v }; });
  need(list[0].v[8] === rows[0].v[8], '最大の駅が画面にない');
  need(list.length >= 40, id + ' の駅が少なすぎます ' + list.length);
  return { area, where, years, totals: years.map((_, i) => list.reduce((s, r) => s + r.v[i], 0)), borders, stations: list, top: [] };
}

/** どちらが上か話題になりやすい、隣り合う県や規模の近い県。 */
export const VERSUS_PAIRS = ['26-27', '19-22', '09-10', '31-32', '16-17', '15-20', '13-27', '14-11', '04-07', '02-03', '33-34', '37-38', '40-43', '45-46', '23-28', '01-47', '05-06', '21-24', '25-29'];
export async function versus(load: Load, pair: string): Promise<VersusProps> {
  const [ca, cb] = pair.split('-');
  const oku = (v: number) => Math.round(v / 100).toLocaleString() + '億円';
  const specs: [string, string, (v: number) => string][] = [
    ['人口', 'total-population', (v) => Math.round(v / 1e4) + '万人'],
    ['世帯の年収', 'annual-income-per-household', (v) => Math.round(v / 10) + '万円'],
    ['日照時間', 'annual-sunshine-duration', (v) => Math.round(v).toLocaleString() + '時間'],
    ['農業産出額', 'agricultural-output', oku],
    ['森林の割合', 'forest-area-ratio', (v) => v + '%'],
    ['外国人宿泊', 'foreign-actual-overnight-guests', (v) => Math.round(v / 1e4) + '万人'],
  ];
  const rounds = await Promise.all(specs.map(async ([label, key, show]) => {
    const rows = json(await load(statsR2Key(key, 'prefecture'))).rows as { areaCode: string; yearCode: string; value: number }[];
    const year = rows.reduce((m, r) => (r.yearCode > m ? r.yearCode : m), '');
    const pick = (c: string) => rows.find((r) => r.yearCode === year && r.areaCode === c)!.value;
    const [a, b] = [pick(to5DigitPrefCode(ca)), pick(to5DigitPrefCode(cb))];
    need(a !== b, label + ' が同じ値');
    return { label, year: year.slice(0, 4), a, b, show: [show(a), show(b)] as [string, string] };
  }));
  const shape = (code: string, x: number) => {
    const list = cities().filter((f) => codeOf(f).startsWith(code) && (FRAME[code]?.keep(...geoCentroid(f)) ?? true));
    const p = geoPath(fittedMercator([[x, 470], [x + 270, 740]], { type: 'FeatureCollection', features: list } as never));
    return list.map((f) => p(f)).join('');
  };
  const short = (c: string) => prefectureShortName(PREF_NAMES().get(c)!);
  return { a: short(ca), b: short(cb), shapeA: shape(ca, 60), shapeB: shape(cb, 750), rounds };
}

export const REGION_PREFS: [string, string, number, number][] = [
  ['hokkaido', '北海道', 1, 1], ['tohoku', '東北', 2, 7], ['kanto', '関東', 8, 14], ['chubu', '中部', 15, 23],
  ['kinki', '近畿', 24, 30], ['chugoku', '中国', 31, 35], ['shikoku', '四国', 36, 39], ['kyushu', '九州', 40, 47],
];
export const codesOf = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => to2DigitPrefCode(a + i));
export async function village(load: Load): Promise<VillageProps> {
  const sums = await Promise.all(REGION_PREFS.map(async ([, name, a, b]) => {
    const all = (await Promise.all(codesOf(a, b).map((c) => meshFile(load, c)))).flat();
    return { name: name === '九州' ? '九州沖縄' : name, now: all.reduce((s, m) => s + m[5], 0), next: all.reduce((s, m) => s + m[6], 0) };
  }));
  const total = sums.reduce((s, r) => s + r.now, 0);
  need(Math.abs(total - 126146099) < 10, '全国の人口 ' + total);
  // 端数は大きい順に配り、合計を合わせる。
  const share = (k: 'now' | 'next') => {
    const raw = sums.map((r) => (r[k] / total) * 100);
    const out = raw.map(Math.floor);
    const rest = Math.round(raw.reduce((s, v) => s + v, 0)) - out.reduce((s, v) => s + v, 0);
    raw.map((v, i) => [v % 1, i]).sort((a, b) => b[0] - a[0]).slice(0, rest).forEach(([, i]) => out[i]++);
    return out;
  };
  const [now, next] = [share('now'), share('next')];
  need(now.reduce((s, v) => s + v, 0) === 100 && next.every((v, i) => v <= now[i]), '100人への換算');
  return { regions: sums.map((r, i) => ({ name: r.name, now: now[i], next: next[i] })) };
}

type RailProps = { s: number; e: number; k: string; y: number; n: string };
export const railLines = (topo: ReturnType<typeof json>, layer: string) =>
  (feature(topo, topo.objects[layer]) as unknown as { features: { properties: RailProps; geometry: { type: string; coordinates: Pt[] | Pt[][] } }[] }).features
    .flatMap(({ properties, geometry }) => ((geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates) as Pt[][]).map((points) => ({ ...properties, points })));
const railFile = (load: Load, code: string) => load('app/geo/history/railway/pref/' + code + '.topojson').then(json);
const kmOf = (points: Pt[]) => points.slice(1).reduce((s, [lon, lat], i) => s + Math.hypot((lon - points[i][0]) * 111.32 * Math.cos((lat * Math.PI) / 180), (lat - points[i][1]) * 110.95), 0);

export const REGION_KEYS = REGION_PREFS.map(([key]) => key);
export async function region(load: Load, key: string): Promise<RegionProps> {
  // 地方の名前か、2桁の都道府県コード。都道府県は形を市区町村の境界で描く。
  const single = /^\d\d$/.test(key);
  const [, name, a, b] = single ? [key, PREF_NAMES().get(key)!, Number(key), Number(key)] as const : REGION_PREFS.find((r) => r[0] === key)!;
  const codes = codesOf(a, b).filter((c) => !isOkinawaAreaCode(c));
  // 遠い島は外す。
  const keep = ([lon, lat]: Pt) => single ? (key === '46' ? lat > 30.95 : key === '32' ? lat < 35.95 : FRAME[key]?.keep(lon, lat) ?? true) : !(lat < 31 || lat > 45.6 || (key === 'chugoku' && lat > 35.95) || (key === 'kyushu' && lat > 34.05) || (key === 'kanto' && lat < 34.85) || (key === 'kyushu' && lon < 129.3) || (key === 'hokkaido' && lon > 145.9));
  const shapes = single ? cities().filter((f) => codeOf(f).startsWith(key)).map((f) => ({ ...f, geometry: { type: 'MultiPolygon', coordinates: ringsOf(f).filter((p) => keep(p[0][0])) } }) as Feature).filter((f) => ringsOf(f).length) : (topologyFeatures(json(path.join(root, 'apps/remotion/public/prefecture.topojson'))).features as Feature[])
    .filter((f) => codes.includes(prefCodeFromTopoProperties(f.properties)!))
    .map((f) => ({ ...f, geometry: { type: 'MultiPolygon', coordinates: ringsOf(f).filter((p) => keep(p[0][0])) } }) as Feature);
  need(single || shapes.length === codes.length, name + ' の県の数');
  const projection = fittedMercator([[50, 270], [1030, 1215]], { type: 'FeatureCollection', features: shapes } as never);
  const topos = await Promise.all(codes.map((c) => railFile(load, c)));
  const d = (points: Pt[]) => 'M' + points.map((p) => projection(p)!.map((v) => v.toFixed(1)).join(' ')).join('L');
  const closed = topos.flatMap((t) => railLines(t, 'events')).filter((l) => (l.k === 'close' || l.k === 'shorten') && !/トロリー|無軌条/.test(l.n));
  const rail = topos.flatMap((t) => railLines(t, 'lines')).filter((l) => l.e === 9999);
  const groups = new Map<string, typeof closed>();
  for (const l of closed) groups.set(l.n + ' ' + l.y, [...(groups.get(l.n + ' ' + l.y) ?? []), l]);
  // 長い廃線から名前を付ける。ほかの名前と線の根元に重ならない場所が無ければ付けない。
  const labels: RegionProps['labels'] = [];
  const boxes: number[][] = [[0, 0, 640, 240]];
  const named = new Set<string>();
  for (const [text, lines] of [...groups].sort((p, q) => q[1].reduce((s, l) => s + kmOf(l.points), 0) - p[1].reduce((s, l) => s + kmOf(l.points), 0))) {
    if (labels.length >= 8) break;
    const line = lines[0].n;
    if (named.has(line) || /系統$/.test(line)) continue;
    const longest = [...lines].sort((p, q) => q.points.length - p.points.length)[0].points;
    const [px, py] = projection(longest[Math.floor(longest.length / 2)])!;
    const label = line + ' ' + lines[0].y + '年';
    const width = [...label].reduce((s, ch) => s + (/[ -~]/.test(ch) ? 17 : 30), 0) + 10;
    const spot = [70, 110, 160, 220].flatMap((r) => [0, 45, -45, 90, -90, 180, 135, -135].map((g) => [px + r * Math.cos((g * Math.PI) / 180), py + r * Math.sin((g * Math.PI) / 180), Math.abs(g) > 90 ? 1 : 0]))
      .map(([x, y, left]) => ({ x, y, left, box: [left ? x - width : x, y - 34, left ? x : x + width, y + 12] }))
      .find(({ box }) => box[0] > 20 && box[2] < 1060 && box[1] > 240 && box[3] < 1225 && !boxes.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]));
    if (!spot) continue;
    named.add(line);
    boxes.push(spot.box, [px - 12, py - 12, px + 12, py + 12]);
    labels.push({ text: label, x: spot.x, y: spot.y, px, py, anchor: spot.left ? 'end' : 'start' });
    void text;
  }
  const line = geoPath(projection);
  return { name, prefs: shapes.map((f) => line(f) ?? ''), rail: rail.map((l) => d(l.points)).join(''), closed: closed.map((l) => d(l.points)).join(''), labels, count: closed.length, last: 2024 };
}

/* ---- 空撮: 国土地理院の写真で廃止区間へ寄る ---- */
/** km は事業者などが公表した廃止区間の長さ。線データの長さと4km以内で合うことを確かめる。 */
const AERIALS: Record<string, { codes: string[]; n: string; years: number[]; km: number; where: string }> = {
  hidaka: { codes: ['01'], n: '日高線', years: [2021], km: 116, where: '北海道の海沿いに' },
  nemuro: { codes: ['01'], n: '根室線', years: [2024], km: 81.7, where: '北海道の山あいに' },
  rumoi: { codes: ['01'], n: '留萌線', years: [2023], km: 35.7, where: '北海道の北西部に' },
  sassho: { codes: ['01'], n: '札沼線', years: [2020], km: 47.6, where: '北海道の石狩川沿いに' },
  esashi: { codes: ['01'], n: '江差線', years: [2014], km: 42.1, where: '北海道の南部に' },
  iwaizumi: { codes: ['03'], n: '岩泉線', years: [2014], km: 38.4, where: '岩手県の山あいに' },
  kashima: { codes: ['08'], n: '鹿島鉄道線', years: [2007], km: 26.9, where: '茨城県の霞ヶ浦の北に' },
  noto: { codes: ['17'], n: '能登線', years: [2005], km: 61, where: '石川県の能登半島に' },
  kabe: { codes: ['34'], n: '可部線', years: [2003], km: 46.2, where: '広島県の太田川沿いに' },
  sanko: { codes: ['32', '34'], n: '三江線', years: [2018], km: 108.1, where: '島根と広島の県境に' },
  shimabara: { codes: ['42'], n: '島原鉄道線', years: [2008], km: 35.3, where: '長崎県の島原半島に' },
  takachiho: { codes: ['45'], n: '高千穂線', years: [2007, 2008], km: 50, where: '宮崎県の渓谷に' },
  osumi: { codes: ['46'], n: '大隅線', years: [1987], km: 98.3, where: '鹿児島県の大隅半島に' },
};
export const AERIAL_KEYS = Object.keys(AERIALS);
export async function aerial(load: Load, cache: string, id: string): Promise<AerialProps> {
  const spec = AERIALS[id];
  const parts = (await Promise.all(spec.codes.map((c) => railFile(load, c)))).flatMap((t) => railLines(t, 'events'))
    .filter((l) => (l.k === 'shorten' || l.k === 'close') && spec.years.includes(l.y) && l.n === spec.n).map((l) => l.points);
  need(parts.length, spec.n + ' の区間がありません');
  const km = parts.reduce((s, p) => s + kmOf(p), 0);
  need(Math.abs(km - spec.km) < 4, spec.n + ' の廃止区間の長さ ' + km);
  // いちばん長いひと続きの真ん中へ寄る。
  const points = [...parts].sort((a, b) => kmOf(b) - kmOf(a))[0];
  const half = kmOf(points) / 2;
  const world = ([lon, lat]: Pt): Pt => [(lon + 180) / 360, 0.5 - merc(lat) / 360];
  let run = 0;
  let mid = points[0];
  for (let i = 1; i < points.length && run < half; i++) { run += kmOf([points[i - 1], points[i]]); mid = points[i]; }
  const [cx, cy] = world(mid);
  // これより広域の写真は海の一部が欠けている。
  const from = 8;
  const to = 13.4;
  const levels: AerialProps['levels'] = [];
  for (let z = from; z <= Math.floor(to); z++) {
    const [x0, y0] = [Math.floor(cx * 2 ** z - 2.2), Math.floor(cy * 2 ** z - 3.9)];
    const [x1, y1] = [Math.floor(cx * 2 ** z + 2.2), Math.floor(cy * 2 ** z + 3.9)];
    const jobs: Pt[] = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) jobs.push([x, y]);
    const tiles: { input: Buffer; left: number; top: number }[] = [];
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let j = jobs.pop(); j; j = jobs.pop()) {
        const file = path.join(cache, 'gsi', z + '-' + j[0] + '-' + j[1] + '.jpg');
        if (!fs.existsSync(file)) {
          const res = await fetch(`https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/${z}/${j[0]}/${j[1]}.jpg`);
          if (res.status === 404) continue; // 海の上など写真の無い区画
          need(res.ok, '地理院タイル HTTP ' + res.status);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        }
        tiles.push({ input: fs.readFileSync(file), left: (j[0] - x0) * 256, top: (j[1] - y0) * 256 });
      }
    }));
    const sheet = await sharp({ create: { width: (x1 - x0 + 1) * 256, height: (y1 - y0 + 1) * 256, channels: 3, background: '#0b2a4a' } }).composite(tiles).png().toBuffer();
    const left = Math.round((cx * 2 ** z - x0) * 256 - 540);
    const top = Math.round((cy * 2 ** z - y0) * 256 - 960);
    const image = await sharp(sheet).extract({ left, top, width: 1080, height: 1920 }).jpeg({ quality: 86 }).toBuffer();
    levels.push({ z, image: 'data:image/jpeg;base64,' + image.toString('base64'), width: 1080, height: 1920 });
  }
  return { levels, lines: parts.map((part) => part.map((p) => { const [x, y] = world(p); return [x - cx, y - cy] as Pt; })), from: from + 0.3, to, year: spec.years.at(-1)!, gradual: spec.years.length > 1, km: Math.round(spec.km), name: spec.n, where: spec.where };
}
