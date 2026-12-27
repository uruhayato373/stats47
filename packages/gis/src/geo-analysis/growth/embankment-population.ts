/**
 * 大規模盛土造成地に住む人口の割合と、盛土の上にある学校。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/embankment-population.ts
 * 盛土の範囲 (A54-23) を約 25m 間隔の格子点に写し、250m 区画 (m250r6-24) の人口を、範囲に入る格子点の割合で分ける。
 * 公開 R2 の A54 は表示用に簡略化され小さい面が潰れているので、公式 ZIP の GML を原典にする。
 */
import { spawnSync } from 'node:child_process';

import { PREFECTURE_COUNT } from '@stats47/area';

import { PREFS, aggregator, chartData, csv, ensure, meshCenter, pct, people, prefecturePoints, readCells, startRun, type Sums } from './common';
import { LAT, LON, ROW, SPLIT, area, fillPoints, insideRing, readGml, type Ring } from './embankment-geometry';
import { municipalityRows, writeMetricValues } from './municipalities';

const SOURCE = 'https://nlftp.mlit.go.jp/ksj/gml/data/A54/A54-23/A54-23_GML.zip';
const METRIC = 'large-embankment-population-share';
const SCHOOLS: Record<string, string> = { '16001': '小学校', '16002': '中学校', '16003': '中等教育学校', '16004': '高等学校', '16012': '特別支援学校', '16014': '義務教育学校' };

async function main() {
  const run = startRun('geo-embankment-population-prefectures');
  await run.fetchInput(SOURCE);
  const zip = run.cachePath(SOURCE);
  const entries = spawnSync('unzip', ['-Z1', zip], { encoding: 'utf8' }).stdout.split('\n').filter((n) => /\/A54-23_\d{2}\.xml$/.test(n));
  run.check('原典 ZIP に 47 県の GML がある', entries.length === PREFECTURE_COUNT, { entries: entries.length });

  const covered = new Set<number>();
  const polygons: { rings: Ring[]; west: number; south: number; east: number; north: number; type: string }[] = [];
  const byPref = new Map<string, { count: number; valley: number; slope: number; m2: number }>();
  const cityCodes = new Set<string>();
  let features = 0;
  let squareMetres = 0;
  for (const entry of entries) {
    const xml = spawnSync('unzip', ['-p', zip, entry], { encoding: 'utf8', maxBuffer: 1024 ** 3 });
    ensure(xml.status === 0, `${entry}: unzip 失敗`);
    for (const { pref, city, type, polygons: list } of readGml(xml.stdout)) {
      features += 1;
      const stat = byPref.get(pref) ?? { count: 0, valley: 0, slope: 0, m2: 0 };
      stat.count += 1;
      if (type === '1') stat.valley += 1;
      if (type === '2') stat.slope += 1;
      cityCodes.add(city);
      for (const rings of list) {
        const m2 = area(rings[0]!) - rings.slice(1).reduce((s, r) => s + area(r), 0);
        stat.m2 += m2;
        squareMetres += m2;
        fillPoints(rings, (index) => covered.add(index));
        let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity];
        for (const [x, y] of rings[0]!) { west = Math.min(west, x!); east = Math.max(east, x!); south = Math.min(south, y!); north = Math.max(north, y!); }
        polygons.push({ rings, west, south, east, north, type });
      }
      byPref.set(pref, stat);
    }
  }
  run.check('盛土は 47 県すべてにある', byPref.size === PREFECTURE_COUNT, { features, municipalities: cityCodes.size });
  const hectares = squareMetres / 10_000;
  // 国土交通省の公表値 (令和 2 年 3 月 51,306 か所・約 10 万 ha、令和 3 年 3 月 50,950 か所・999 市区町村)。
  run.check('面の総面積が公表の約 10 万 ha と 1 割以内', Math.abs(hectares - 100_000) <= 10_000, { hectares: Math.round(hectares) });
  const latticeHectares = [...covered].reduce((s, index) => s + (111_000 / LAT) * (111_320 / LON) * Math.cos((((Math.floor(index / ROW) + 0.5) / LAT) * Math.PI) / 180), 0) / 10_000;
  run.check('格子点から求めた面積が面の総面積と 5% 以内 (重なりの分だけ小さくてよい)', latticeHectares <= hectares * 1.01 && latticeHectares >= hectares * 0.95, { latticeHectares: Math.round(latticeHectares), hectares: Math.round(hectares) });

  const agg = aggregator();
  let matched = 0;
  for (const pref of PREFS) {
    const fields = ['PTN_2020', 'PTN_2050'];
    const cells = await readCells(run, 'm250r6', pref.code, fields);
    const coarse = await readCells(run, 'mesh1000r6', pref.code, fields);
    for (const field of fields) {
      const sum = (list: typeof cells) => list.reduce((s, c) => s + c.v[field]!, 0);
      run.check(`${pref.code} ${field}: 250m の和 = 1km の和`, Math.abs(sum(cells) - sum(coarse)) <= 10_000);
    }
    const rows: (number | string)[][] = [];
    for (const c of cells) {
      const [x, y] = meshCenter(c.code);
      const i0 = Math.round(x * LON - SPLIT / 2);
      const j0 = Math.round(y * LAT - SPLIT / 2);
      let points = 0;
      for (let j = j0; j < j0 + SPLIT; j += 1) for (let i = i0; i < i0 + SPLIT; i += 1) if (covered.has(j * ROW + i)) points += 1;
      matched += points;
      // 人口 (1 万倍の整数) × 格子点の数。割る 100 は最後にまとめて行う。
      const full = SPLIT * SPLIT;
      agg.push(pref.code, c.city, {
        cells: 1,
        total: c.v.PTN_2020! * full, on: c.v.PTN_2020! * points, off: c.v.PTN_2020! * (full - points),
        touching: points > 0 ? c.v.PTN_2020! * full : 0,
        half: points >= full / 2 ? c.v.PTN_2020! * full : 0,
        total2050: c.v.PTN_2050! * full, on2050: c.v.PTN_2050! * points,
      });
      if (points > 0) rows.push([c.code, c.city, points, c.v.PTN_2020!, c.v.PTN_2050!]);
    }
    run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'cityCode', 'coveredPointsOf100', 'PTN_2020x10000', 'PTN_2050x10000'], cells: cells.length, rows });
  }
  agg.verify(run);
  const scale = SPLIT * SPLIT;
  const persons = (v: number) => people(v / scale);
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(persons(agg.national.total!) - 126_146_099) <= 1);
  run.check('盛土の上 + それ以外 = 人口', agg.national.on! + agg.national.off! === agg.national.total);
  run.check('人のいる区画に入った格子点は、盛土の格子点の内数', matched > 0 && matched <= covered.size, { inPopulatedCells: matched, all: covered.size });

  // 学校: 代表点が盛土の面に入るか。
  const D = 0.02;
  const grid = new Map<string, number[]>();
  polygons.forEach((p, n) => {
    for (let i = Math.floor(p.west / D); i <= Math.floor(p.east / D); i += 1)
      for (let j = Math.floor(p.south / D); j <= Math.floor(p.north / D); j += 1) {
        const key = `${i}:${j}`;
        const list = grid.get(key);
        if (list) list.push(n);
        else grid.set(key, [n]);
      }
  });
  const schools = (await prefecturePoints(run, 'P29', '23')).filter((f) => SCHOOLS[String(f.p.P29_003)] && String(f.p.P29_007) !== '2').map((f) => {
    const hit = (dx: number, dy: number) => (grid.get(`${Math.floor((f.x + dx) / D)}:${Math.floor((f.y + dy) / D)}`) ?? []).find((n) => {
      const p = polygons[n]!;
      const [x, y] = [f.x + dx, f.y + dy];
      return x >= p.west && x <= p.east && y >= p.south && y <= p.north && p.rings.reduce((inside, ring) => inside !== insideRing(x, y, ring), false);
    });
    const on = hit(0, 0);
    // 代表点から 50m の 8 方向のどれかが面に入れば「近い」。校地の広さと代表点のずれを見る感度。
    const lat = 50 / 111_000;
    const lon = 50 / (111_320 * Math.cos((f.y * Math.PI) / 180));
    const near = on !== undefined || [0, 1, 2, 3, 4, 5, 6, 7].some((k) => hit(lon * Math.cos((k * Math.PI) / 4), lat * Math.sin((k * Math.PI) / 4)) !== undefined);
    return { pref: f.pref, city: String(f.p.P29_001), name: String(f.p.P29_004), type: SCHOOLS[String(f.p.P29_003)]!, on: on === undefined ? 0 : 1, near: near ? 1 : 0, embankment: on === undefined ? '' : polygons[on]!.type, x: f.x, y: f.y };
  });
  const schoolAgg = aggregator();
  for (const s of schools) schoolAgg.push(s.pref, s.city, { total: 1, on: s.on, off: 1 - s.on, near: s.near, elementary: s.type === '小学校' ? 1 : 0, elementaryOn: s.type === '小学校' ? s.on : 0 });
  schoolAgg.verify(run);
  run.check('学校: 盛土の上 + それ以外 = 全数', schoolAgg.national.on! + schoolAgg.national.off! === schoolAgg.national.total);

  const view = (s: Sums) => ({
    pop2020: persons(s.total!), on2020: persons(s.on!), sharePct2020: pct(s.on!, s.total!),
    touchingPct: pct(s.touching!, s.total!), halfPct: pct(s.half!, s.total!),
    pop2050: persons(s.total2050!), on2050: persons(s.on2050!), sharePct2050: pct(s.on2050!, s.total2050!),
  });
  const schoolView = (s: Sums | undefined) => ({ schools: s?.total ?? 0, schoolsOn: s?.on ?? 0, schoolsOnPct: s ? pct(s.on!, s.total!) : null, schoolsNear50m: s?.near ?? 0, elementary: s?.elementary ?? 0, elementaryOn: s?.elementaryOn ?? 0 });
  const share = (s: Sums) => (s.total === 0 ? null : Number(((s.on! / s.total!) * 100).toFixed(3)));
  const { rows: cities, unnamedPopulation } = municipalityRows(run, agg, 'total');
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => {
    const e = byPref.get(p.code)!;
    return { pref: p.code, prefName: p.name, embankments: e.count, valley: e.valley, slope: e.slope, hectares: Math.round(e.m2 / 10_000), ...view(agg.byPref.get(p.code)!), ...schoolView(schoolAgg.byPref.get(p.code)) };
  })));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, spanningShare: c.spanningShare, cells: c.sums.cells, ...view(c.sums), ...schoolView(schoolAgg.byCity.get(`${c.pref}:${c.code}`)?.sums) }))));
  run.write('evidence/schools-on-embankment.csv', csv(schools.filter((s) => s.on).sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name)).map(({ pref, city, type, name, embankment }) => ({ pref, cityCode: city, type, name, embankmentType: embankment }))));
  run.write('evidence/summary.json', {
    metricKey: METRIC, national: view(agg.national), schools: schoolView(schoolAgg.national),
    embankments: features, municipalitiesWithEmbankment: cityCodes.size, hectares: Math.round(hectares), unnamedCodePopulation: unnamedPopulation === 0 ? 0 : Math.round(unnamedPopulation / scale),
    sensitivity: '面積で分けた値 (sharePct)・区画の半分以上が盛土の区画だけ (halfPct)・盛土に少しでもかかる区画すべて (touchingPct)',
  });
  writeMetricValues(run, METRIC, '2020', PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!)! })), { rows: cities, value: share });
  const formula = '250m区画の2020年人口を、大規模盛土造成地(A54-23)に入る面積の割合で分けて足し、県の2020年人口で割った値。';
  chartData(run, 'embankment-population-share', {
    year: '2020', label: '大規模盛土造成地に住む人の割合', subtitle: '盛土の範囲は2023年3月・面積で按分', unit: '%', formula,
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.on!, agg.byPref.get(p.code)!.total!)!])),
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
