/**
 * 年末年始の地図×統計 5 問 (contents/blog/geo-SLUG/data) の共通処理。
 * 入力は公開 R2 ミラーと国土数値情報の公式 ZIP を読み、版・bytes・SHA-256 を evidence/inputs.json に固定する。
 * 途中成果物 (区画・施設の行) は作業ディレクトリに書き、git には県・市区町村の集計と途中成果物の SHA だけを置く。
 * 外部への書き込みはしない。
 */
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

import { fetchCities, fetchPrefectures, PREFECTURE_COUNT, to2DigitPrefCode } from '@stats47/area';
import { SITE } from '@stats47/types';

export const R2 = SITE.r2PublicBaseUrl;
export const SCALE = 10_000;
export const WORK = process.env.GEO_GROWTH_WORK ?? path.join(os.tmpdir(), 'stats47-geo-growth');
// リポジトリのルートから実行する (district-change の生成と同じ)。
const REPO = process.cwd();

export const PREFS = fetchPrefectures().map((p) => ({ code: to2DigitPrefCode(p.prefCode), areaCode: p.prefCode, name: p.prefName }));
const CITY_NAMES = new Map(fetchCities().map((c) => [c.cityCode, c.cityName]));

export function ensure(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
export const sha256 = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');
export const pct = (n: number, d: number) => (d === 0 ? null : Math.round((n / d) * 1000) / 10);
export const people = (scaled: number) => Math.round(scaled / SCALE);

interface InputRecord { id: string; url: string; bytes: number; sha256: string; retrievedAt: string }

export interface Run {
  readonly slug: string;
  readonly dataDir: string;
  fetchInput(url: string, pin?: { bytes: number; sha256: string }): Promise<Buffer>;
  cachePath(url: string): string;
  check(name: string, ok: boolean, detail?: unknown): void;
  artifact(name: string, value: unknown): void;
  write(relative: string, content: string | object): void;
  finish(): void;
}

/** 版の固定: 前回の evidence/inputs.json があれば bytes・SHA-256 の一致を要求する (差し替えを黙って通さない)。 */
export function startRun(slug: string): Run {
  const dataDir = path.join(REPO, 'contents/blog', slug, 'data');
  const inputsPath = path.join(dataDir, 'evidence/inputs.json');
  const previous = new Map<string, InputRecord>(
    fs.existsSync(inputsPath) ? (JSON.parse(fs.readFileSync(inputsPath, 'utf8')).inputs as InputRecord[]).map((i) => [i.url, i]) : []
  );
  const inputs = new Map<string, InputRecord>();
  const checks: { name: string; ok: boolean; detail?: unknown }[] = [];
  const artifacts: { name: string; bytes: number; sha256: string }[] = [];
  const cachePath = (url: string) => path.join(WORK, 'cache', new URL(url).hostname, new URL(url).pathname);
  const write = (relative: string, content: string | object) => {
    const file = path.join(dataDir, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
  };
  return {
    slug,
    dataDir,
    cachePath,
    write,
    async fetchInput(url, pin) {
      const file = cachePath(url);
      let body: Buffer;
      let retrievedAt: string;
      if (fs.existsSync(file) && fs.existsSync(`${file}.at`)) {
        body = fs.readFileSync(file);
        retrievedAt = fs.readFileSync(`${file}.at`, 'utf8');
      } else {
        let response: Response | undefined;
        for (let attempt = 0; attempt < 4; attempt += 1) {
          try {
            response = await fetch(url, { headers: { 'User-Agent': 'stats47-geo-analysis/1.0' } });
            if (response.ok) { body = Buffer.from(await response.arrayBuffer()); break; }
          } catch (error) {
            if (attempt === 3) throw error;
          }
          await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
        }
        ensure(response?.ok, `取得失敗: ${response?.status} ${url}`);
        retrievedAt = new Date().toISOString();
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, body!);
        fs.writeFileSync(`${file}.at`, retrievedAt);
      }
      const record = { id: path.basename(new URL(url).pathname), url, bytes: body!.byteLength, sha256: sha256(body!), retrievedAt };
      for (const expected of [pin, previous.get(url)]) {
        if (expected) ensure(expected.bytes === record.bytes && expected.sha256 === record.sha256, `${url}: 固定した版と bytes/SHA-256 が一致しない`);
      }
      inputs.set(url, { ...record, retrievedAt: previous.get(url)?.retrievedAt ?? retrievedAt });
      return body!;
    },
    check(name, ok, detail) {
      checks.push({ name, ok, ...(detail === undefined ? {} : { detail }) });
      ensure(ok, `検査に失敗: ${name} ${JSON.stringify(detail ?? '')}`);
    },
    artifact(name, value) {
      const text = `${JSON.stringify(value)}\n`;
      const file = path.join(WORK, slug, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
      artifacts.push({ name, bytes: Buffer.byteLength(text), sha256: sha256(text) });
    },
    finish() {
      write('evidence/inputs.json', { inputs: [...inputs.values()].sort((a, b) => a.url.localeCompare(b.url)) });
      write('evidence/pref-artifacts.json', {
        note: '途中成果物 (区画・施設の行) は git に置かない。同じ入力で再実行すると同じ SHA-256 になる。',
        script: `packages/gis/src/geo-analysis/growth/`,
        artifacts,
      });
      write('evidence/conservation.json', { status: checks.every((c) => c.ok) ? 'PASS' : 'FAIL', passed: checks.filter((c) => c.ok).length, total: checks.length, checks });
      console.log(`${slug}: 検査 ${checks.filter((c) => c.ok).length}/${checks.length} PASS`);
    },
  };
}

// ---- TopoJSON ---------------------------------------------------------------
interface Topology {
  transform?: { scale: [number, number]; translate: [number, number] };
  arcs: [number, number][][];
  objects: Record<string, { geometries: { type: string; coordinates?: unknown; arcs?: unknown; properties: Record<string, unknown> }[] }>;
}

/** 点はそのまま、線は頂点の平均を代表点にして返す。 */
export function topoPoints(body: Buffer): { x: number; y: number; p: Record<string, unknown> }[] {
  const t = JSON.parse(body.toString('utf8')) as Topology;
  const { scale = [1, 1], translate = [0, 0] } = t.transform ?? {};
  const arcs = t.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => {
      if (t.transform) { x += dx; y += dy; } else { x = dx; y = dy; }
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]] as const;
    });
  });
  return Object.values(t.objects).flatMap((object) =>
    object.geometries.map((g) => {
      if (g.type === 'Point') {
        const [x, y] = g.coordinates as [number, number];
        return { x: x * scale[0] + translate[0], y: y * scale[1] + translate[1], p: g.properties };
      }
      ensure(g.type === 'LineString' || g.type === 'MultiLineString', `想定外の形状 ${g.type}`);
      const ids = (g.arcs as unknown[]).flat(2) as number[];
      const vertices = ids.flatMap((i) => arcs[i >= 0 ? i : ~i]!);
      return {
        x: vertices.reduce((s, v) => s + v[0], 0) / vertices.length,
        y: vertices.reduce((s, v) => s + v[1], 0) / vertices.length,
        p: g.properties,
      };
    })
  );
}

/** 鉄道 (N02-25) の駅。原典は路線ごとに 1 行の線なので、頂点の平均を位置にする。 */
export async function railwayStations(run: Run) {
  const points = topoPoints(await run.fetchInput(`${R2}/gis/mlit-ksj/N02/25/N02-25_Station.topojson`));
  run.check('駅の行がすべて駅名とグループコードを持つ', points.length > 10_000 && points.every((s) => s.p.stationName && s.p.stationGroupCode), { rows: points.length });
  return points.map((s) => ({ x: s.x, y: s.y, name: String(s.p.stationName), group: String(s.p.stationGroupCode), code: String(s.p.stationCode), provider: String(s.p.serviceProviderType), line: String(s.p.lineName), operator: String(s.p.operatorName) }));
}

/** 公開 R2 の単体 GIS 配信一覧から県別ファイルを 47 県そろえて読む。 */
export async function prefecturePoints(run: Run, dataId: 'P04' | 'P05' | 'P11' | 'P29', version: string) {
  const out: { x: number; y: number; p: Record<string, unknown>; pref: string }[] = [];
  for (const pref of PREFS) {
    const body = await run.fetchInput(`${R2}/gis/mlit-ksj/${dataId}/${version}/${pref.code}.topojson`);
    const rows = topoPoints(body);
    run.check(`${dataId} ${pref.code} に地物がある`, rows.length > 0);
    for (const row of rows) {
      ensure(row.x > 122 && row.x < 154 && row.y > 20 && row.y < 46, `${dataId} ${pref.code}: 座標が日本の範囲外`);
      out.push({ ...row, pref: pref.code });
    }
  }
  return out;
}

// ---- メッシュ ---------------------------------------------------------------
/** 3次 (8桁)・2分の1 (9桁)・4分の1 (10桁) メッシュの中心。 */
export function meshCenter(meshCode: string): [number, number] {
  ensure(/^\d{4}[0-7]{2}\d{2}[1-4]{0,2}$/.test(meshCode), `メッシュコード ${meshCode}`);
  let south = (Number(meshCode.slice(0, 2)) * 2) / 3 + Number(meshCode[4]) / 12 + Number(meshCode[6]) / 120;
  let west = 100 + Number(meshCode.slice(2, 4)) + Number(meshCode[5]) / 8 + Number(meshCode[7]) / 80;
  let w = 1 / 80;
  let h = 1 / 120;
  for (const digit of meshCode.slice(8)) {
    w /= 2;
    h /= 2;
    const q = Number(digit) - 1;
    west += (q % 2) * w;
    south += Math.floor(q / 2) * h;
  }
  return [west + w / 2, south + h / 2];
}

export interface Cell { code: string; city: string; x: number; y: number; v: Record<string, number>; secret: boolean }

/** 4分の1 (250m) メッシュは承認済み集合に無いので、公開 R2 の配布一覧から読む。版は evidence/inputs.json が固定する。 */
async function quarterMeshFiles(run: Run, pref: string) {
  const list = JSON.parse((await run.fetchInput(`${R2}/app/geo/datasets/m250r6/item.json`)).toString('utf8')) as { version: string; assets: { key: string }[] };
  return list.assets.map((a) => a.key).filter((key) => key.startsWith(`gis/mlit-ksj/m250r6/${list.version}/${pref}/`));
}

async function mirrorFiles() {
  const inputs = await import('../district-change-inputs');
  return { m500r6: inputs.DISTRICT_CHANGE_M500_FILES, mesh1000r6: inputs.DISTRICT_CHANGE_M1000_FILES };
}

/** 承認済みの入力集合 (bytes・SHA-256 固定) から県の区画を読む。fields は 1 万倍の整数にする。 */
export async function readCells(run: Run, dataId: 'm250r6' | 'm500r6' | 'mesh1000r6', pref: string, fields: readonly string[]): Promise<Cell[]> {
  const files: readonly (readonly [key: string, bytes?: number, hash?: string, records?: number])[] =
    dataId === 'm250r6'
      ? (await quarterMeshFiles(run, pref)).map((key) => [key] as const)
      : (await mirrorFiles())[dataId].filter(([key]) =>
          dataId === 'm500r6' ? key.startsWith(`gis/mlit-ksj/m500r6/24/${pref}/`) : key.endsWith(`/24/${pref}.topojson`)
        );
  ensure(files.length > 0, `${dataId} ${pref}: 承認済み入力が無い`);
  const cells: Cell[] = [];
  for (const [key, bytes, hash, records] of files) {
    const body = await run.fetchInput(`${R2}/${key}`, bytes && hash ? { bytes, sha256: hash } : undefined);
    const t = JSON.parse(body.toString('utf8')) as Topology;
    const list = Object.values(t.objects)[0]!.geometries;
    ensure(records === undefined || list.length === records, `${key}: 地物数が一致しない`);
    for (const { properties: p } of list) {
      const code = String(p.MESH_ID);
      const [x, y] = meshCenter(code);
      const v: Record<string, number> = {};
      for (const f of fields) {
        const value = p[f];
        ensure(typeof value === 'number' && Number.isFinite(value) && value >= 0, `${key} ${code}: ${f} が数値ではない`);
        v[f] = Math.round(value * SCALE);
      }
      cells.push({ code, city: String(p.SHICODE), x, y, v, secret: p.HITOKU2025 === '*' || p.HITOKU2050 === '*' });
    }
  }
  return cells;
}

// ---- 距離 -------------------------------------------------------------------
export function metres(ax: number, ay: number, bx: number, by: number) {
  const r = Math.PI / 180;
  const s = Math.sin(((by - ay) * r) / 2) ** 2 + Math.cos(ay * r) * Math.cos(by * r) * Math.sin(((bx - ax) * r) / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(s));
}

/** 県境を越えて最寄りを探す格子索引。距離は直線 (大円) で道のりではない。同じ距離なら入力の並びで先の点を返す。 */
export function nearestPointIndex<T extends { x: number; y: number }>(points: readonly T[]) {
  const D = 0.05;
  const grid = new Map<number, T[]>();
  const key = (i: number, j: number) => i * 100_000 + j;
  for (const p of points) {
    const k = key(Math.floor(p.x / D), Math.floor(p.y / D));
    const list = grid.get(k);
    if (list) list.push(p);
    else grid.set(k, [p]);
  }
  ensure(points.length > 0, '最寄り探索の点が無い');
  return (x: number, y: number): { point: T; d: number } => {
    const ci = Math.floor(x / D);
    const cj = Math.floor(y / D);
    // 輪 r の点は少なくとも (r-1) 格子ぶん離れる。経度 1 度が最も短い方向で下限を取る。
    const step = D * 111_000 * Math.cos(((Math.abs(y) + 1) * Math.PI) / 180);
    let best = Infinity;
    let point = points[0]!;
    for (let r = 0; (r - 1) * step <= best && r < 800; r += 1) {
      for (let i = ci - r; i <= ci + r; i += 1) {
        const edge = i === ci - r || i === ci + r;
        for (let j = cj - r; j <= cj + r; j += edge ? 1 : Math.max(1, 2 * r)) {
          for (const p of grid.get(key(i, j)) ?? []) {
            const d = metres(x, y, p.x, p.y);
            if (d < best) { best = d; point = p; }
          }
        }
      }
    }
    return { point, d: best };
  };
}

export function nearestIndex(points: readonly { x: number; y: number }[]) {
  const nearest = nearestPointIndex(points);
  return (x: number, y: number) => nearest(x, y).d;
}

/** 索引の結果を総当たりと照合する (固定間隔の標本)。 */
export function verifyNearest(run: Run, name: string, points: readonly { x: number; y: number }[], sample: readonly { x: number; y: number; d: number }[]) {
  const bad = sample.filter((s) => Math.abs(points.reduce((m, p) => Math.min(m, metres(s.x, s.y, p.x, p.y)), Infinity) - s.d) > 0.01);
  run.check(`${name}: 最寄り距離が総当たりと一致 (${sample.length} 区画)`, bad.length === 0, bad.slice(0, 3));
}

// ---- 集計 -------------------------------------------------------------------
export type Sums = Record<string, number>;
export function add(into: Sums, from: Sums) {
  for (const [k, v] of Object.entries(from)) into[k] = (into[k] ?? 0) + v;
}

/** 県・市区町村・全国へ足し、市区町村の和が県に、県の和が全国に一致することを確かめる。 */
export function aggregator() {
  const byPref = new Map<string, Sums>();
  const byCity = new Map<string, { pref: string; sums: Sums }>();
  const national: Sums = {};
  return {
    byPref,
    byCity,
    national,
    push(pref: string, city: string, values: Sums) {
      if (!byPref.has(pref)) byPref.set(pref, {});
      if (!byCity.has(`${pref}:${city}`)) byCity.set(`${pref}:${city}`, { pref, sums: {} });
      add(byPref.get(pref)!, values);
      add(byCity.get(`${pref}:${city}`)!.sums, values);
      add(national, values);
    },
    verify(run: Run) {
      const prefOfCity = new Map<string, Sums>();
      for (const { pref, sums } of byCity.values()) {
        if (!prefOfCity.has(pref)) prefOfCity.set(pref, {});
        add(prefOfCity.get(pref)!, sums);
      }
      const nationalFromPref: Sums = {};
      for (const s of byPref.values()) add(nationalFromPref, s);
      const same = (a: Sums, b: Sums) => Object.keys({ ...a, ...b }).every((k) => a[k] === b[k]);
      run.check('市区町村の和 = 県 (全県)', [...byPref].every(([p, s]) => same(s, prefOfCity.get(p)!)));
      run.check('県の和 = 全国', same(national, nationalFromPref));
    },
    cities() {
      return [...byCity].map(([key, { pref, sums }]) => {
        const code = key.split(':')[1]!;
        const spanning = code.includes('_');
        const names = code.split('_').map((c) => CITY_NAMES.get(c) ?? null);
        return { pref, prefName: PREFS.find((p) => p.code === pref)!.name, code, name: spanning ? `複数市区町村にまたがる区画 (${code})` : (names[0] ?? `名称なし (${code})`), spanning, sums };
      }).sort((a, b) => a.code.localeCompare(b.code));
    },
  };
}

export function csv(rows: readonly Record<string, unknown>[]) {
  ensure(rows.length > 0, 'CSV の行が無い');
  const columns = Object.keys(rows[0]!);
  const cell = (v: unknown) => (v === null || v === undefined ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return `${[columns.join(','), ...rows.map((r) => columns.map((c) => cell(r[c])).join(','))].join('\n')}\n`;
}

/** 図の生成器が読む 2 形式 (棒・タイル地図) と出典 manifest。 */
export function chartData(
  run: Run,
  name: string,
  spec: { label: string; year: string; subtitle: string; unit: string; formula: string; values: Map<string, number>; scheme?: string; map?: boolean }
) {
  const data = [...spec.values]
    .map(([code, value]) => ({ areaCode: PREFS.find((p) => p.code === code)!.areaCode, areaName: PREFS.find((p) => p.code === code)!.name, value }))
    .sort((a, b) => b.value - a.value || a.areaCode.localeCompare(b.areaCode))
    .map((row, i, all) => ({ areaCode: row.areaCode, areaName: row.areaName, rank: all.findIndex((r) => r.value === row.value) + 1, value: row.value }));
  const source = {
    kind: 'derived',
    surveyScope: 'not-applicable',
    surveyScopeReason: `${spec.formula} 統計調査の集計表ではなく、国土数値情報を重ねた独自の派生値。`,
    source: `script:packages/gis/src/geo-analysis/growth/ (${run.slug})`,
    inputs: 'data/evidence/inputs.json',
    derived: spec.formula,
  };
  run.write(`${name}-prefecture-rankings.json`, { label: spec.label, year: spec.year, unit: spec.unit, data });
  run.write(`${name}-prefecture-rankings.source.json`, source);
  if (spec.map !== false) {
    run.check(`${name}: 地図は 47 県`, data.length === PREFECTURE_COUNT);
    run.write(`${name}-tile-grid.json`, { title: spec.label, subtitle: spec.subtitle, unit: spec.unit, scheme: spec.scheme ?? 'Oranges', legendLabels: ['低い', '高い'], data });
    run.write(`${name}-tile-grid.source.json`, source);
  }
  return data;
}
