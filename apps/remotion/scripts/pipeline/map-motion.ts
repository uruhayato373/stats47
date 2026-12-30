/**
 * 見せ方の違う動画と画像の内部見本を作る。投稿・予約・投稿台帳には触れない。
 *   npm run review-map-motion --workspace stats47-remotion [-- --only=peaks,flow]
 * 数値は公開中のR2と原典の地図から毎回数え直し、公開済みの記事・分析の件数と合わなければ止める。
 */
import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { isOkinawaAreaCode, PREFECTURE_COUNT, to2DigitPrefCode } from '@stats47/area';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '@stats47/r2-storage/keys';
import { geoCentroid, geoPath } from 'd3-geo';
import type { Feature } from 'geojson';
import sharp from 'sharp';
import { FLOOD_ARCHIVES } from '../../../../packages/gis/src/geo-analysis/flood-inputs';
import { readFloodFeatures } from '../../../../packages/gis/src/geo-analysis/flood-source-reader';
import { fittedMercator, topologyFeatures } from '../../../../packages/gis/src/map/geometry.mjs';
import { computeBuzzMapGeo } from '../../src/features/buzz-map/geo';
import type { FloodProps, QuizProps, ZoomProps } from '../../src/features/sns-review/MapMotion';
import { INSET } from '../../src/features/sns-review/inset';
import { dense, hundred, HUNDRED_KEYS, networksRegion, terrain, TERRAIN_KEYS } from './map-expand';
import { base, flow, gone, half, networksVideo, peaks, SIZE_KEYS, sizes, sizesOf } from './map-lab';
import { aerial, AERIAL_KEYS, codeOf as cityCode, FRAME, local, PREF_NAMES, region, REGION_KEYS, STATION_KEYS, stations, versus, VERSUS_PAIRS, village } from './map-lab2';
import { ages, cargo, hubs, morning, paths, swarm } from './map-moves';

const root = path.resolve(import.meta.dirname ?? __dirname, '../../../..');
const out = path.join(root, '.local/video-review');
const cache = path.join(os.tmpdir(), 'stats47-map-motion');
const W = 1080;
const H = 1920;
const json = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const need = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
const inputs: Record<string, string> = {};
/** 公開R2から取得して一時領域に置く。expected があれば版の一致を要求する。 */
async function load(key: string, expected?: string): Promise<string> {
  const file = path.join(cache, key);
  if (!fs.existsSync(file)) {
    const res = await fetch(R2_PUBLIC_ORIGIN + '/' + key);
    need(res.ok, key + ' HTTP ' + res.status);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  inputs[key] = sha(fs.readFileSync(file));
  need(!expected || inputs[key] === expected, key + ' 原典の版が分析時と違います');
  return file;
}
const municipalities = () =>
  topologyFeatures(json(path.join(root, 'apps/web/public/municipalities.topojson'))).features as Feature[];

/* ---- GIS重ね: 病院 × 洪水浸水想定区域。区域の判定は全国集計と同じ河川区分10・20の両方を使う ---- */
const SCALE = 2;
/** 個別に扱う県。富山は洪水、東京は寄る地図の元の作品がある。 */
const TOYAMA = '16';
const TOKYO = '13';
const HOKKAIDO = '01';
const PREFS = Array.from({ length: PREFECTURE_COUNT }, (_, i) => to2DigitPrefCode(i + 1));
const inFrame = (code: string, f: Feature) => (FRAME[code]?.keep ?? (() => true))(...geoCentroid(f));
function area(code: string) {
  const all = municipalities().filter((f) => cityCode(f).startsWith(code));
  const cities = all.filter((f) => inFrame(code, f));
  const projection = fittedMercator([[50, 480], [1030, 1420]], { type: 'FeatureCollection', features: cities } as never);
  return { all, cities, projection };
}
async function hospitals(code: string) {
  const file = await load('gis/mlit-ksj/P04/20/' + code + '.topojson');
  return (topologyFeatures(json(file)).features as Feature[])
    .filter((f) => Number(f.properties?.facilityType) === 1)
    .map((f) => (f.geometry as unknown as { coordinates: [number, number] }).coordinates);
}
/** 県を覆う1次メッシュ。 */
function meshesOf(all: Feature[]) {
  const found = new Set<string>();
  const walk = (v: unknown): void => {
    const list = v as unknown[];
    if (typeof list[0] === 'number') found.add(String(Math.floor((list[1] as number) * 1.5)) + String(Math.floor(list[0] as number) - 100));
    else list.forEach(walk);
  };
  all.forEach((f) => walk((f.geometry as unknown as { coordinates: unknown }).coordinates));
  return found;
}
function inPolygon([x, y]: [number, number], rings: number[][][]) {
  let inside = false;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i];
      const [bx, by] = ring[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    }
  return inside;
}
/** 1つの原典ファイルを読み、県ごとに区域を画素に塗り、病院の点を判定する。ファイルごとに別プロセスで動かす。 */
async function scan(zip: string, suffix: string, result: string, codes: string) {
  const targets = await Promise.all(codes.split(',').map(async (code) => ({
    code, projection: area(code).projection, points: await hospitals(code), inside: new Set<number>(), mask: Buffer.alloc(W * SCALE * H * SCALE),
  })));
  const unzip = spawn('unzip', ['-p', zip, '*' + suffix], { stdio: ['ignore', 'pipe', 'inherit'] });
  const closed = new Promise((resolve) => unzip.on('close', resolve));
  await readFloodFeatures(unzip.stdout, ({ geometry }) => {
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    for (const rings of polygons) {
      let [w, so, e, n] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const [x, y] of rings[0]) { w = Math.min(w, x); e = Math.max(e, x); so = Math.min(so, y); n = Math.max(n, y); }
      for (const { projection, points, inside, mask } of targets) {
        points.forEach((p, i) => {
          if (p[0] >= w && p[0] <= e && p[1] >= so && p[1] <= n && !inside.has(i) && inPolygon(p, rings)) inside.add(i);
        });
        const pixels = rings.map((ring) => ring.map((c) => projection(c as [number, number])!.map((v) => v * SCALE - 0.5)));
        let top = Infinity;
        let bottom = -Infinity;
        for (const [, y] of pixels[0]) {
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
        for (let y = Math.max(0, Math.ceil(top)); y <= Math.min(H * SCALE - 1, Math.floor(bottom)); y++) {
          const cross: number[] = [];
          for (const ring of pixels)
            for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
              const [ax, ay] = ring[i];
              const [bx, by] = ring[j];
              if (ay > y !== by > y) cross.push(((bx - ax) * (y - ay)) / (by - ay) + ax);
            }
          cross.sort((a, b) => a - b);
          for (let i = 0; i + 1 < cross.length; i += 2) {
            const from = Math.max(0, Math.ceil(cross[i]));
            const to = Math.min(W * SCALE - 1, Math.floor(cross[i + 1]));
            if (to >= from) mask.fill(255, y * W * SCALE + from, y * W * SCALE + to + 1);
          }
        }
      }
    }
  });
  need((await closed) === 0, 'unzip ' + zip);
  for (const { code, inside, mask } of targets)
    fs.writeFileSync(result + '-' + code + '.mask.png', await sharp(mask, { raw: { width: W * SCALE, height: H * SCALE, channels: 1 } }).png().toBuffer());
  fs.writeFileSync(result + '.json', JSON.stringify(Object.fromEntries(targets.map((v) => [v.code, [...v.inside]]))));
}
let scans: Promise<Map<string, { inside: Set<number>; masks: string[] }>> | null = null;
/** 必要な県をまとめて1回だけ読む。全県を読んだときは、公開済みの記事の全国件数と一致することを確かめる。 */
function floodScans(codes: string[]) {
  return (scans ??= (async () => {
    const manifest = json(await load('app/geo/population-flood-risk/manifest.json'));
    const found = new Map(codes.map((c) => [c, { inside: new Set<number>(), masks: [] as string[] }]));
    const covers = codes.map((c) => [c, meshesOf(area(c).all)] as const);
    const queue = FLOOD_ARCHIVES.map((a) => ({ a, codes: covers.filter(([, m]) => m.has(a.meshCode)).map(([c]) => c) })).filter((q) => q.codes.length);
    await Promise.all(codes.map(hospitals));
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let q = queue.pop(); q; q = queue.pop()) {
        const pinned = manifest.inputs.find((i: { key: string }) => i.key === q!.a.key);
        need(pinned, q.a.key + ' が分析の入力にありません');
        const result = path.join(cache, 'scan-' + q.a.riverClass + '-' + q.a.meshCode + '-' + sha(Buffer.from(q.codes.join())).slice(0, 8));
        if (!fs.existsSync(result + '.json')) {
          const zip = await load(q.a.key, pinned.sha256);
          await promisify(execFile)(process.execPath, [...process.execArgv, process.argv[1], '--scan', zip, q.a.entrySuffix, result, q.codes.join()], { cwd: root });
        }
        const part = json(result + '.json') as Record<string, number[]>;
        for (const c of q.codes) {
          part[c].forEach((i) => found.get(c)!.inside.add(i));
          found.get(c)!.masks.push(result + '-' + c + '.mask.png');
        }
      }
    }));
    if (codes.length === PREFECTURE_COUNT) {
      const total = (await Promise.all(codes.map(hospitals))).reduce((s, p) => s + p.length, 0);
      const inside = [...found.values()].reduce((s, v) => s + v.inside.size, 0);
      need(total === 8269 && inside === 3494, '全国の件数が公開記事と違います ' + inside + '/' + total);
      console.log('洪水の区域にある病院 全国', inside, '/', total);
    }
    return found;
  })());
}
async function flood(code: string, codes: string[]): Promise<FloodProps> {
  const points = await hospitals(code);
  const { inside, masks } = (await floodScans(codes)).get(code)!;
  if (code === TOYAMA) {
    const article = fs.readFileSync(await load('app/blog/geo-flood-zone-hospitals-schools/article.md'), 'utf8');
    need(article.includes(points.length + 'の病院のうち' + inside.size + 'が区域の中') && article.includes('病院8,269') && article.includes('病院が3,494'), '公開記事の件数と違います');
  }
  const { cities, projection } = area(code);
  const mask = Buffer.alloc(W * SCALE * H * SCALE);
  for (const f of masks) {
    const part = await sharp(f).extractChannel(0).raw().toBuffer();
    for (let i = 0; i < mask.length; i++) if (part[i]) mask[i] = 255;
  }
  const rgba = Buffer.alloc(mask.length * 4);
  for (let i = 0; i < mask.length; i++) if (mask[i]) rgba.set([67, 200, 255, 255], i * 4);
  const png = await sharp(rgba, { raw: { width: W * SCALE, height: H * SCALE, channels: 4 } }).png({ palette: true }).toBuffer();
  const line = geoPath(projection);
  return {
    name: PREF_NAMES().get(code)!, omitted: FRAME[code]?.note && code !== HOKKAIDO ? FRAME[code].note.replace('は省略', 'は図から省略') : '',
    land: cities.map((f) => line(f) ?? ''),
    zone: 'data:image/png;base64,' + png.toString('base64'),
    points: points.map((p, i) => {
      const [x, y] = projection(p)!;
      return { x, y, hit: inside.has(i), shown: FRAME[code]?.keep(...p) ?? true };
    }),
    nationalShare: Math.round((3494 / 8269) * 1000) / 10,
  };
}

/* ---- 寄る地図: 全国 → 1つの都道府県の1km区画 ---- */
async function zoom(code: string): Promise<ZoomProps> {
  const item = json(await load('app/geo/population-flood-risk/item.json'));
  const detail = json(await load('app/geo/population-flood-risk/pref/' + code + '.json'));
  const change = new Map<string, number>(
    item.rows.map((r: { areaCode: string; values: { populationChangeRate: number } }) => [to2DigitPrefCode(r.areaCode), r.values.populationChangeRate])
  );
  need(change.size === PREFECTURE_COUNT, '47都道府県の推計');
  const up = [...change].filter(([, v]) => v > 0).map(([c]) => c);
  need(up.join() === TOKYO && [...change.values()].every((v) => v !== 0), '人口が増えるのは東京だけではありません ' + up);
  const geo = computeBuzzMapGeo(json(path.join(root, 'apps/remotion/public/prefecture.topojson')), null, {
    level: 'pref', ratio: '916', type: 'A', insetBox: INSET,
  });
  const { place } = base('916');
  const px = (lon: number, lat: number) => {
    const p = place(lon, lat);
    need(p, code + ' の区画が地図の外です');
    return p!;
  };
  const keep = FRAME[code]?.keep ?? (() => true);
  type Mesh = [string, number, number, number, number, number, number, number];
  const meshes = (detail.meshes as Mesh[]).filter((m) => keep(m[1] / 1e6, m[2] / 1e6));
  need(meshes.every((m) => m[5] > 0), '2020年に人が住まない区画があります');
  const cells = { up: '', down: '' };
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const count = { up: 0, down: 0 };
  for (const [, w, s, e, n, before, after] of meshes) {
    if (after === before) continue;
    const [x0, y1] = px(w / 1e6, s / 1e6);
    const [x1, y0] = px(e / 1e6, n / 1e6);
    const kind = after > before ? 'up' : 'down';
    count[kind]++;
    cells[kind] += 'M' + x0.toFixed(4) + ' ' + y0.toFixed(4) + 'H' + x1.toFixed(4) + 'V' + y1.toFixed(4) + 'H' + x0.toFixed(4) + 'Z';
    box[0] = Math.min(box[0], x0);
    box[1] = Math.min(box[1], y0);
    box[2] = Math.max(box[2], x1);
    box[3] = Math.max(box[3], y1);
  }
  // 全国図の県の形は粗いので、寄ったあとは市区町村の境目を使う。
  const borders = municipalities()
    .filter((f) => cityCode(f).startsWith(code))
    .flatMap((f) => {
      const g = f.geometry as unknown as { type: string; coordinates: number[][][][] | number[][][] };
      return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as number[][][][];
    })
    .filter((p) => p[0].every(([lon, lat]) => keep(lon, lat)))
    .flat()
    .map((ring) => 'M' + ring.map(([lon, lat]) => px(lon, lat).map((v) => v.toFixed(4)).join(' ')).join('L') + 'Z')
    .join('');
  return {
    code, name: PREF_NAMES().get(code)!, omitted: FRAME[code]?.note ?? '',
    prefs: [...geo.mainland, ...(geo.inset ?? [])].map(({ code: c, d }) => ({ code: to2DigitPrefCode(c), d })),
    cells, count, borders, same: meshes.length - count.up - count.down,
    focus: { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, width: box[2] - box[0], height: box[3] - box[1] },
    rate: change.get(code)!,
  };
}

/* ---- 地図クイズ: 条件に当てはまる市町村 (東京23区と政令市の区は除く) ---- */
type Quiz = { key: string; hit: (v: number) => boolean; answer: [string, string]; stat: string; source: string; hints?: string[]; year?: string };
const QUIZZES: Record<string, Quiz> = {
  zaisei: { key: 'fiscal-strength-index', year: '2024', hit: (v) => v >= 1, answer: ['税収などの財源が', '標準の必要額以上'], stat: '財政力指数が1以上', source: '年度　東京23区を除く　総務省「市町村決算カード」', hints: ['20321', '23211', '02411'] },
  aged: { key: 'elderly-population-ratio', hit: (v) => v >= 55, answer: ['65歳以上の人が', '55%以上'], stat: '65歳以上が55%以上', source: '年　東京23区を除く　総務省「国勢調査」' },
  small: { key: 'total-population', hit: (v) => v < 1000, answer: ['住んでいる人が', '1,000人より少ない'], stat: '人口1,000人未満', source: '年　東京23区を除く　総務省「国勢調査」' },
  farm: { key: 'employed-people-ratio-primary', hit: (v) => v >= 33.4, answer: ['働く人の3人に1人が', '農業・林業・漁業'], stat: '第1次産業が3分の1超', source: '年　東京23区を除く　総務省「国勢調査」' },
  foreign: { key: 'foreign-resident-count-per-100k', hit: (v) => v >= 5000, answer: ['20人に1人以上が', '外国人住民'], stat: '外国人が人口の5%以上', source: '年　東京23区を除く　総務省「国勢調査」' },
  daytime: { key: 'day-time-population-ratio', hit: (v) => v >= 120, answer: ['昼の人口が', '夜より2割以上多い'], stat: '昼夜間人口比率120以上', source: '年　東京23区を除く　総務省「国勢調査」' },
  growth: { key: 'census-population-change-rate-5y', hit: (v) => v >= 5, answer: ['2020年からの5年で', '人口が5%以上増えた'], stat: '5年で5%以上の増加', source: '年　東京23区を除く　総務省「国勢調査」' },
};
/** 名前を置く海の上の場所。 */
const QUIZ_LABELS = [{ x: 330, y: 890 }, { x: 420, y: 1390 }, { x: 640, y: 610 }];
async function quiz(id: string): Promise<QuizProps> {
  const q = QUIZZES[id];
  const data = json(await load(statsR2Key(q.key, 'city')));
  type Row = { areaCode: string; areaName: string; yearCode: string; value: number | null };
  const year = q.year ?? (data.rows as Row[]).reduce((m, r) => (r.yearCode > m ? r.yearCode : m), '');
  const rows = (data.rows as Row[]).filter((r) => r.yearCode === year && r.value !== null && !/区$|特別区部$/.test(r.areaName));
  need(rows.length >= 1710 && rows.length <= 1718 && new Set(rows.map((r) => r.areaCode)).size === rows.length, id + ' 市町村の数 ' + rows.length);
  const hits = rows.filter((r) => q.hit(r.value!));
  need(hits.length >= 12 && hits.length <= 130, id + ' 該当 ' + hits.length);
  const shapes = new Map<string, Feature[]>();
  for (const f of municipalities()) shapes.set(cityCode(f), [...(shapes.get(cityCode(f)) ?? []), f]);
  // 政令市は区の形しか無いことがあるので、市の全区の中心の平均を使う。
  const centre = (code: string) => {
    const parts = shapes.get(code) ?? [...shapes].filter(([c]) => c.startsWith(code.slice(0, 4)) || (code === '14130' && /^1413\d$/.test(c))).flatMap(([, f]) => f);
    need(parts.length, '境界がありません ' + code);
    const c = parts.map((f) => geoCentroid(f));
    return [0, 1].map((i) => c.reduce((s, v) => s + v[i], 0) / c.length) as [number, number];
  };
  const { prefs, place } = base('916');
  const placed = hits.map((r) => ({ code: r.areaCode, name: r.areaName.split(' ').at(-1)!, p: place(...centre(r.areaCode)) }));
  const points = placed.flatMap(({ code, name, p }) => (p ? [{ code, name, x: p[0], y: p[1] }] : []));
  const used = new Set<string>();
  const hints = q.hints?.map((code) => {
    const row = points.find((r) => r.code === code);
    need(row, 'ヒントの市町村が該当しません ' + code);
    return { code, name: row!.name };
  }) ?? QUIZ_LABELS.map((l) => {
    const near = points.filter((p) => p.name.length <= 5 && !used.has(p.code)).sort((a, b) => Math.hypot(a.x - l.x, a.y - l.y) - Math.hypot(b.x - l.x, b.y - l.y))[0];
    used.add(near.code);
    return { code: near.code, name: near.name };
  });
  return {
    prefs, points: points.map(({ x, y, code }) => ({ x, y, code })), hints, total: rows.length, hits: hits.length, answer: q.answer, stat: q.stat,
    source: year + q.source, omitted: placed.length - points.length,
  };
}

async function main() {
  // 途中で止まっても正常終了に見えないよう、最後まで進んだときだけ 0 にする。
  process.exitCode = 1;
  fs.mkdirSync(cache, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
  const stills = ['half', 'sizes', 'gone', 'region', 'dense'];
  const each = (type: string, keys: string[], make: (key: string) => Promise<object>) => Object.fromEntries(keys.map((k) => [type + '-' + k, () => make(k)]));
  const others = PREFS.filter((c) => c !== TOKYO);
  // 名前は「型」または「型-対象」。型だけを指定すると全対象を作る。--missing を付けると、まだ無いものだけを作る。
  const makers: Record<string, () => Promise<object>> = {
    flood: () => flood('16', ['16']), zoom: () => zoom('13'), quiz: () => quiz('zaisei'),
    peaks: () => peaks(load), flow: () => flow(load, '13'), networks: () => networksVideo(load),
    swarm: () => swarm(load), hubs: () => hubs(load), ages: () => ages(load), morning: () => morning(load), cargo: () => cargo(load), paths: () => paths(load),
    half: () => half(load), sizes: () => sizes(load), gone: () => gone(load),
    stations: () => stations('tokyo'), versus: () => versus(load, '11-12'), village: () => village(load), aerial: () => aerial(load, cache, 'hidaka'),
    ...each('region', [...REGION_KEYS, ...PREFS.filter((c) => !isOkinawaAreaCode(c))], (k) => region(load, k)),
    ...each('local', PREFS, (k) => local(load, k)),
    ...each('flow', others, (k) => flow(load, k)),
    ...each('ages', PREFS, (k) => ages(load, k)),
    ...each('paths', PREFS, (k) => paths(load, k)),
    ...each('zoom', others, (k) => zoom(k)),
    ...each('flood', PREFS.filter((c) => c !== TOYAMA), (k) => flood(k, PREFS)),
    ...each('quiz', Object.keys(QUIZZES).filter((k) => k !== 'zaisei'), quiz),
    ...each('stations', STATION_KEYS.filter((k) => k !== 'tokyo'), stations),
    ...each('versus', VERSUS_PAIRS, (k) => versus(load, k)),
    ...each('aerial', AERIAL_KEYS.filter((k) => k !== 'hidaka'), (k) => aerial(load, cache, k)),
    ...each('networks', REGION_KEYS, (k) => networksRegion(load, k)),
    ...each('dense', PREFS, (k) => dense(load, k)),
    ...each('sizes', SIZE_KEYS, (k) => sizesOf(load, k)),
    ...each('hundred', HUNDRED_KEYS, (k) => hundred(load, k)),
    ...each('terrain', TERRAIN_KEYS, (k) => terrain(cache, k)),
  };
  const fileOf = (name: string) => path.join(out, 'motion-' + name + (stills.includes(name.split('-')[0]) ? '.png' : '.mp4'));
  const names = Object.keys(makers).filter((n) => (!only || only.split(',').some((o) => o === n || o === n.split('-')[0])) && !(process.argv.includes('--missing') && fs.existsSync(fileOf(n))));
  need(names.length, '対象がありません ' + only);
  const serveUrl = await bundle({ entryPoint: path.join(root, 'apps/remotion/src/features/sns-review/MapMotion.tsx'), publicDir: path.join(root, 'apps/remotion/public') });
  const browser = await openBrowser('chrome', { browserExecutable: process.env.CHROME_PATH ?? null, chromiumOptions: { gl: 'angle' } });
  const failed: string[] = [];
  try {
    for (const name of names) {
      const kind = name.split('-')[0];
      const file = fileOf(name);
      try {
        const data = await makers[name]();
        const options = { serveUrl, inputProps: { kind, data }, puppeteerInstance: browser, chromiumOptions: { gl: 'angle' as const } };
        const composition = await selectComposition({ ...options, id: 'MapMotion' });
        const frames = process.argv.find((v) => v.startsWith('--frames='))?.slice(9).split(',').map(Number);
        if (frames) {
          for (const s of frames) if (s * composition.fps < composition.durationInFrames) await renderStill({ ...options, composition, frame: Math.round(s * composition.fps), output: path.join(cache, `check-${name}-${s}.png`), scale: 0.4 });
          console.log('OK', name, '静止画');
          continue;
        }
        if (stills.includes(kind)) await renderStill({ ...options, composition, output: file });
        else await renderMedia({ ...options, composition, codec: 'h264', outputLocation: file, muted: true, concurrency: 4 });
        // 図形などの大きい入力を除いた、画面に出る数だけを残す。
        const facts = {
          ...Object.fromEntries(Object.entries(data).filter(([, v]) => JSON.stringify(v).length < 1200)),
          ...(kind === 'flood' ? { hospitals: (data as FloodProps).points.length, inZone: (data as FloodProps).points.filter((v) => v.hit).length } : {}),
        };
        fs.mkdirSync(path.join(out, 'evidence'), { recursive: true });
        fs.writeFileSync(path.join(out, 'evidence', name + '.json'), JSON.stringify({ generatedAt: new Date().toISOString(), sha256: sha(fs.readFileSync(file)), facts, inputs }, null, 2) + '\n');
        console.log('OK', name);
      } catch (e) {
        failed.push(name);
        console.error('NG', name, String(e).slice(0, 400));
      }
    }
    need(!failed.length, '作れなかったもの ' + failed.join());
    process.exitCode = 0;
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(serveUrl, { recursive: true, force: true });
  }
}
const at = process.argv.indexOf('--scan');
(at > 0 ? scan(process.argv[at + 1], process.argv[at + 2], process.argv[at + 3], process.argv[at + 4]) : main()).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
