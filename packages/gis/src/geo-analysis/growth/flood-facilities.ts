/**
 * 問5: 洪水浸水想定区域にある病院・学校はどこか。
 *   node --import tsx packages/gis/src/geo-analysis/growth/flood-facilities.ts
 * 病院 (P04-20) と学校 (P29-23) の代表点を、A31b-25 の想定最大規模 (河川区分 10・20 の承認済み全 ZIP) に包含判定する。
 */
import { spawn } from 'node:child_process';

import { fetchCities } from '@stats47/area';

import { FLOOD_ARCHIVES } from '../flood-inputs';
import { readFloodFeatures } from '../flood-source-reader';
import { PREFS, R2, aggregator, chartData, csv, ensure, metres, pct, prefecturePoints, readCells, startRun } from './common';

interface Facility { kind: 'hospital' | 'school'; pref: string; city: string; name: string; type: string; x: number; y: number; beds: number; depth: number }

const SCHOOL_CLASSES: Record<string, string> = { '16001': '小学校', '16002': '中学校', '16003': '中等教育学校', '16004': '高等学校', '16012': '特別支援学校', '16014': '義務教育学校' };
const CITIES = fetchCities();

/** 所在地の先頭の市区町村名からコードを引く (最も長く一致するもの)。 */
function cityFromAddress(pref: (typeof PREFS)[number], address: string): string {
  const normalize = (v: string) => v.replace(/\s/g, '').replace(/ヶ/g, 'ケ');
  const text = normalize(address).replace(new RegExp(`^${pref.name}`), '');
  let best = { code: '', length: 0 };
  for (const city of CITIES) {
    if (!city.cityCode.startsWith(pref.code)) continue;
    const local = normalize(city.cityName.replace(pref.name, ''));
    if ((text.startsWith(local) || text.replace(/^.+?郡/, '').startsWith(local)) && local.length > best.length) best = { code: city.cityCode, length: local.length };
  }
  return best.code;
}

function inRing(x: number, y: number, ring: number[][]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i]!;
    const [bx, by] = ring[j]!;
    if (ay! > y !== by! > y && x < ((bx! - ax!) * (y - ay!)) / (by! - ay!) + ax!) inside = !inside;
  }
  return inside;
}

async function main() {
  const run = startRun('geo-flood-zone-hospitals-schools');
  const nameOf = new Map(CITIES.map((c) => [c.cityCode, c.cityName]));
  const facilities: Facility[] = [];
  const p04 = await prefecturePoints(run, 'P04', '20');
  for (const f of p04.filter((v) => Number(v.p.facilityType) === 1)) {
    const pref = PREFS.find((p) => p.code === f.pref)!;
    facilities.push({ kind: 'hospital', pref: f.pref, city: cityFromAddress(pref, String(f.p.address ?? '')), name: String(f.p.facilityName), type: '病院', x: f.x, y: f.y, beds: Number(f.p.beds ?? 0), depth: 0 });
  }
  const p29 = await prefecturePoints(run, 'P29', '23');
  for (const f of p29.filter((v) => SCHOOL_CLASSES[String(v.p.P29_003)] && String(v.p.P29_007) !== '2')) {
    facilities.push({ kind: 'school', pref: f.pref, city: String(f.p.P29_001), name: String(f.p.P29_004), type: SCHOOL_CLASSES[String(f.p.P29_003)]!, x: f.x, y: f.y, beds: 0, depth: 0 });
  }

  // 所在地の文字列から引けない病院 (政令市の区名始まり・改名前の市名) は、位置の 500m 区画の市区町村にする。
  const unresolved = facilities.filter((f) => !f.city);
  const addressMatched = facilities.filter((f) => f.kind === 'hospital').length - unresolved.length;
  for (const pref of PREFS) {
    const targets = unresolved.filter((f) => f.pref === pref.code);
    if (!targets.length) continue;
    const cells = (await readCells(run, 'm500r6', pref.code, ['PTN_2020'])).filter((c) => !c.city.includes('_'));
    const distance = (f: Facility, c: (typeof cells)[number]) => metres(f.x, f.y, c.x, c.y);
    for (const f of targets) f.city = cells.reduce((a, b) => (distance(f, b) < distance(f, a) ? b : a)).city;
  }
  run.check('すべての施設に市区町村コードがある', facilities.every((f) => /^\d{5}$/.test(f.city)), { addressMatched, byLocation: unresolved.length });

  const D = 0.02;
  const grid = new Map<string, Facility[]>();
  for (const f of facilities) {
    const key = `${Math.floor(f.x / D)}:${Math.floor(f.y / D)}`;
    grid.set(key, [...(grid.get(key) ?? []), f]);
  }

  // 原典 ZIP は 8 本ずつ先に取り、判定は 1 本ずつ読む。
  for (let i = 0; i < FLOOD_ARCHIVES.length; i += 8) await Promise.all(FLOOD_ARCHIVES.slice(i, i + 8).map((a) => run.fetchInput(a.url)));
  let features = 0;
  const perArchive: (string | number)[][] = [];
  for (const [index, archive] of FLOOD_ARCHIVES.entries()) {
    const unzip = spawn('unzip', ['-p', run.cachePath(archive.url), `*${archive.entrySuffix}`], { stdio: ['ignore', 'pipe', 'inherit'] });
    const closed = new Promise<number | null>((resolve) => unzip.on('close', resolve));
    const count = await readFloodFeatures(unzip.stdout, (feature) => {
      const depth = Number(feature.properties.A31b_201);
      ensure(Number.isInteger(depth) && depth >= 1 && depth <= 6, `${archive.url}: 浸水深コード ${depth}`);
      const polygons = (feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates) as number[][][][];
      for (const rings of polygons) {
        let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity];
        for (const [x, y] of rings[0]!) {
          west = Math.min(west, x!);
          east = Math.max(east, x!);
          south = Math.min(south, y!);
          north = Math.max(north, y!);
        }
        for (let i = Math.floor(west / D); i <= Math.floor(east / D); i += 1)
          for (let j = Math.floor(south / D); j <= Math.floor(north / D); j += 1)
            for (const f of grid.get(`${i}:${j}`) ?? []) {
              if (f.depth >= depth || f.x < west || f.x > east || f.y < south || f.y > north) continue;
              if (rings.reduce((inside, ring) => inside !== inRing(f.x, f.y, ring), false)) f.depth = depth;
            }
      }
    });
    ensure((await closed) === 0, `${archive.url}: unzip 失敗`);
    features += count;
    perArchive.push([archive.riverClass, archive.meshCode, count]);
    if (index % 20 === 0) console.log(index, FLOOD_ARCHIVES.length);
  }
  run.check('承認済みの洪水 ZIP をすべて読んだ', perArchive.length === FLOOD_ARCHIVES.length, { archives: perArchive.length, features });
  run.artifact('flood-feature-counts.json', perArchive);
  run.artifact('facilities.json', facilities);

  const agg = aggregator();
  for (const f of facilities) {
    const values: Record<string, number> = {};
    for (const kind of ['hospital', 'school']) {
      const on = f.kind === kind ? 1 : 0;
      values[`${kind}_total`] = on;
      values[`${kind}_out`] = on && f.depth === 0 ? 1 : 0;
      values[`${kind}_in`] = on && f.depth >= 1 ? 1 : 0;
      values[`${kind}_05m`] = on && f.depth >= 2 ? 1 : 0;
      values[`${kind}_3m`] = on && f.depth >= 3 ? 1 : 0;
      for (let d = 1; d <= 6; d += 1) values[`${kind}_d${d}`] = on && f.depth === d ? 1 : 0;
    }
    values.beds_total = f.beds;
    values.beds_in = f.depth >= 1 ? f.beds : 0;
    values.beds_3m = f.depth >= 3 ? f.beds : 0;
    agg.push(f.pref, f.city, values);
  }
  agg.verify(run);
  for (const kind of ['hospital', 'school']) {
    run.check(`${kind}: 区域内+区域外 = 全施設`, agg.national[`${kind}_in`]! + agg.national[`${kind}_out`]! === agg.national[`${kind}_total`]);
    run.check(`${kind}: 深さ 6 区分の和 = 区域内`, [1, 2, 3, 4, 5, 6].reduce((s, d) => s + agg.national[`${kind}_d${d}`]!, 0) === agg.national[`${kind}_in`]);
  }
  const view = (s: Record<string, number>) => ({
    hospitals: s.hospital_total,
    hospitalsInZone: s.hospital_in,
    hospitalsInZonePct: pct(s.hospital_in!, s.hospital_total!),
    hospitals05m: s.hospital_05m,
    hospitals3m: s.hospital_3m,
    hospitalBeds: s.beds_total,
    hospitalBedsInZone: s.beds_in,
    hospitalBeds3m: s.beds_3m,
    schools: s.school_total,
    schoolsInZone: s.school_in,
    schoolsInZonePct: pct(s.school_in!, s.school_total!),
    schools05m: s.school_05m,
    schools3m: s.school_3m,
  });
  const prefRows = PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }));
  const cityRows = agg.cities().map(({ pref, prefName, code, sums }) => ({ pref, prefName, code, name: nameOf.get(code) ?? `名称なし (${code})`, ...view(sums) }));
  run.write('evidence/prefectures.csv', csv(prefRows));
  run.write('evidence/municipalities.csv', csv(cityRows));
  // 1 ファイル 1MB を超えないよう、病院と学校に分ける。
  for (const kind of ['hospital', 'school'] as const) {
    run.write(
      `evidence/${kind}s-in-zone.csv`,
      csv(facilities.filter((f) => f.kind === kind && f.depth > 0).sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name)).map((f) => ({ pref: f.pref, cityCode: f.city, cityName: nameOf.get(f.city) ?? '', type: f.type, name: f.name, depthRank: f.depth, ...(kind === 'hospital' ? { beds: f.beds } : {}) })))
    );
  }
  const unnamed = facilities.filter((f) => !nameOf.has(f.city)).length;
  run.write('evidence/summary.json', { national: view(agg.national), depthRanks: { hospital: [1, 2, 3, 4, 5, 6].map((d) => agg.national[`hospital_d${d}`]), school: [1, 2, 3, 4, 5, 6].map((d) => agg.national[`school_d${d}`]) }, floodArchives: perArchive.length, floodFeatures: features, hospitalsAssignedByLocation: unresolved.length, facilitiesWithUnnamedCode: unnamed });

  // 別の分析 (公開中の洪水区域の人口割合、1km 区画の中心) と県の並びが食い違わないことを確かめる。
  const flood = JSON.parse((await run.fetchInput(`${R2}/app/geo/population-flood-risk/item.json`)).toString('utf8')) as { rows: { areaCode: string; values: Record<string, number> }[] };
  const ranks = (values: number[]) => values.map((v) => values.filter((w) => w < v).length);
  const a = ranks(PREFS.map((p) => flood.rows.find((r) => r.areaCode === p.areaCode)!.values.floodExposureShare2020!));
  const b = ranks(PREFS.map((p) => agg.byPref.get(p.code)!.school_in! / agg.byPref.get(p.code)!.school_total!));
  const rankCorrelation = 1 - (6 * a.reduce((s, v, i) => s + (v - b[i]!) ** 2, 0)) / (47 * (47 ** 2 - 1));
  run.check('学校の区域内割合と区域内人口割合の順位相関が 0.8 以上', rankCorrelation >= 0.8, { rankCorrelation: Math.round(rankCorrelation * 1000) / 1000 });
  for (const [kind, label] of [['hospital', '病院'], ['school', '学校']] as const) {
    chartData(run, `flood-zone-${kind}-share`, {
      year: '2025',
      label: `洪水浸水想定区域にある${label}の割合`,
      subtitle: '想定最大規模・代表点が区域内',
      unit: '%',
      formula: `${label}の代表点がA31b(想定最大規模)の区域に入る数 ÷ 県内の${label}数。`,
      scheme: 'Blues',
      values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)![`${kind}_in`]!, agg.byPref.get(p.code)![`${kind}_total`]!) ?? 0])),
    });
  }
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
