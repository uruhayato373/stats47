/**
 * 住民から見た人口密度 (人口加重人口密度) と、人が住んでいない土地の割合。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/settlement-density.ts <weighted|uninhabited>
 * どちらも 500m 区画の人口 (m500r6-24) から出す。加重密度は「その人が住む区画の人口密度」を全住民で平均した値。
 */
import { to2DigitPrefCode } from '@stats47/area';
import { statsR2Key } from '@stats47/r2-storage/keys';

import { cityPolygons, halfMeshArea, halfMeshIndex, halfMeshesByCity, HALF_LAT, HALF_ROW, spanningAssigner } from './city-polygons';
import { PREFS, R2, SCALE, aggregator, chartData, csv, ensure, pct, people, readCells, startRun, type Cell, type Sums } from './common';
import { MIN_CELLS, censusPopulation, municipalityRows, writeMetricValues } from './municipalities';

const FIELDS = ['PTN_2020', 'PTN_2050'] as const;
/** 人口集中地区の目安と同じ 1km2 あたり 4,000 人。 */
const DENSE = 4_000;

async function readAll(run: ReturnType<typeof startRun>) {
  const cells: (Cell & { pref: string })[] = [];
  for (const pref of PREFS) for (const c of await readCells(run, 'm500r6', pref.code, FIELDS)) cells.push({ ...c, pref: pref.code });
  /** 県境・市区町村境で行が分かれる区画は、番号ごとに人口を足してから密度にする。 */
  const total = new Map<string, Record<string, number>>();
  for (const c of cells) {
    const t = total.get(c.code) ?? { PTN_2020: 0, PTN_2050: 0 };
    for (const f of FIELDS) t[f] = t[f]! + c.v[f]!;
    total.set(c.code, t);
  }
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(cells.reduce((s, c) => s + c.v.PTN_2020!, 0)) - 126_146_099) <= 1);
  return { cells, total };
}

async function weighted() {
  const run = startRun('geo-population-weighted-density');
  const { cells, total } = await readAll(run);
  const agg = aggregator();
  const assign = await spanningAssigner(run);
  const byPref = new Map<string, (string | number)[][]>(PREFS.map((p) => [p.code, []]));
  for (const c of cells) {
    const values: Sums = { cells: 1 };
    const city = assign(c);
    const row: (string | number)[] = [c.code, city];
    for (const f of FIELDS) {
      const density = Math.round((total.get(c.code)![f]! / SCALE / halfMeshArea(c.y)) * 1_000_000);
      // 0.1 人単位の整数 × 整数の密度。丸めの誤差なしで保存則を確かめるため。
      const heads = Math.round(c.v[f]! / 1000);
      values[f] = c.v[f]!;
      values[`heads_${f}`] = heads;
      values[`density_${f}`] = heads * density;
      values[`dense_${f}`] = density >= DENSE ? c.v[f]! : 0;
      row.push(c.v[f]!, density);
    }
    agg.push(c.pref, city, values);
    byPref.get(c.pref)!.push(row);
  }
  ensure(agg.national.density_PTN_2020! < Number.MAX_SAFE_INTEGER, '整数の範囲を超えた');
  for (const [code, rows] of byPref) run.artifact(`pref/${code}.json`, { columns: ['meshCode', 'cityCode', ...FIELDS.flatMap((f) => [`${f}x10000`, `${f}DensityPerKm2`])], rows });
  agg.verify(run);
  const mean = (s: Sums, f: string) => (s[`heads_${f}`] === 0 ? null : Math.round(s[`density_${f}`]! / s[`heads_${f}`]!));
  const max = cells.reduce((m, c) => Math.max(m, (total.get(c.code)!.PTN_2020! / SCALE / halfMeshArea(c.y)) * 1_000_000), 0);
  run.check('どの県の平均も、0 より大きく全国でいちばん濃い区画より小さい', PREFS.every((p) => mean(agg.byPref.get(p.code)!, 'PTN_2020')! > 0 && mean(agg.byPref.get(p.code)!, 'PTN_2020')! < max));
  const view = (s: Sums) => ({
    pop2020: people(s.PTN_2020!), density2020: mean(s, 'PTN_2020'), density2050: mean(s, 'PTN_2050'),
    changePct: mean(s, 'PTN_2050') === null || !mean(s, 'PTN_2020') ? null : Math.round((mean(s, 'PTN_2050')! / mean(s, 'PTN_2020')! - 1) * 1000) / 10,
    densePct2020: pct(s.dense_PTN_2020!, s.PTN_2020!), densePct2050: pct(s.dense_PTN_2050!, s.PTN_2050!),
  });
  const { rows: cities, unnamedPopulation } = municipalityRows(run, agg, 'PTN_2020', MIN_CELLS, await censusPopulation(run));
  const formula = '500m区画の人口密度を、その区画の人口で重みづけて平均した値 (2020年)。';
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, spanningShare: c.spanningShare, cells: c.sums.cells, ...view(c.sums) }))));
  run.write('evidence/summary.json', { metricKey: 'population-weighted-density', formula, denseLinePerKm2: DENSE, densestCellPerKm2: Math.round(max), national: view(agg.national), unnamedCodePopulation: unnamedPopulation });
  writeMetricValues(run, 'population-weighted-density', '2020', PREFS.map((p) => ({ areaCode: p.areaCode, value: mean(agg.byPref.get(p.code)!, 'PTN_2020')! })), { rows: cities, value: (s) => mean(s, 'PTN_2020') }, '人/km²');
  chartData(run, 'population-weighted-density', { year: '2020', label: '住民から見た人口密度', subtitle: '500m区画の密度を住む人で平均・2020年', unit: '人/km²', scheme: 'Blues', formula, values: new Map(PREFS.map((p) => [p.code, mean(agg.byPref.get(p.code)!, 'PTN_2020')!])) });
  run.finish();
}

async function uninhabited() {
  const run = startRun('geo-uninhabited-land-prefectures');
  const { cells } = await readAll(run);
  /** 区画の番号 (位置) → 人口。 */
  const lived = new Map<number, Record<string, number>>();
  for (const c of cells) {
    const key = halfMeshIndex(c.x, c.y);
    const t = lived.get(key) ?? { PTN_2020: 0, PTN_2050: 0 };
    for (const f of FIELDS) t[f] = t[f]! + c.v[f]!;
    lived.set(key, t);
  }
  const owner = halfMeshesByCity(await cityPolygons(run));
  const agg = aggregator();
  let covered = 0;
  for (const [index, city] of owner) {
    const lat = (Math.floor(index / HALF_ROW) + 0.5) / HALF_LAT;
    // 面積は 100m2 単位の整数で足す。
    const area = Math.round(halfMeshArea(lat) / 100);
    const p = lived.get(index);
    covered += p?.PTN_2020 ?? 0;
    agg.push(to2DigitPrefCode(city), city, {
      cells: 1, area,
      empty2020: !p || p.PTN_2020 === 0 ? area : 0,
      // 2050 年は推計が 1 人未満になる区画も人が住まない側に数える。
      empty2050: !p || p.PTN_2050! < SCALE ? area : 0,
      emptyStrict2020: !p || p.PTN_2020! < SCALE ? area : 0,
    });
  }
  agg.verify(run);
  const missed = 1 - covered / cells.reduce((s, c) => s + c.v.PTN_2020!, 0);
  run.check('中心が海に出て市区町村に付かない区画の人口が全国の 1% 未満', missed < 0.01, { pct: Math.round(missed * 10000) / 100 });
  const km2 = (v: number) => Math.round(v / 10_000);
  const official = JSON.parse((await run.fetchInput(`${R2}/${statsR2Key('total-area-excluding-northern-territories-and-takeshima', 'prefecture')}`)).toString('utf8')) as { rows: { areaCode: string; yearCode: string; value: number; unit: string }[] };
  const latest = [...new Set(official.rows.map((r) => r.yearCode))].sort().pop();
  const off = PREFS.map((p) => {
    const row = official.rows.find((r) => r.areaCode === p.areaCode && r.yearCode === latest)!;
    const published = row.unit.normalize('NFKC') === 'ha' ? row.value / 100 : row.value;
    return { name: p.name, published, computed: km2(agg.byPref.get(p.code)!.area!), diffPct: Math.round((km2(agg.byPref.get(p.code)!.area!) / published - 1) * 1000) / 10 };
  });
  run.check('区画を足した面積が、公表の総面積と全県で 3% 以内', off.every((o) => Math.abs(o.diffPct) <= 3), { year: latest, unit: official.rows[0]!.unit, worst: [...off].sort((a, b) => Math.abs(b.diffPct) - Math.abs(a.diffPct)).slice(0, 5) });
  const view = (s: Sums) => ({
    areaKm2: km2(s.area!), emptyKm2: km2(s.empty2020!), emptyPct2020: pct(s.empty2020!, s.area!), emptyStrictPct2020: pct(s.emptyStrict2020!, s.area!),
    emptyKm2In2050: km2(s.empty2050!), emptyPct2050: pct(s.empty2050!, s.area!),
  });
  const { rows } = municipalityRows(run, agg, 'cells', 0);
  const cities = rows.map((c) => ({ ...c, excluded: c.sums.cells! < MIN_CELLS ? `区画が${MIN_CELLS}未満` : '' }));
  const share = (s: Sums) => Number(((s.empty2020! / s.area!) * 100).toFixed(3));
  const formula = '2020年に人が住んでいない500m区画の面積 ÷ 県の面積 (どちらも中心が県に入る区画で数える)。';
  run.artifact('cities.json', { columns: ['cityCode', 'cells', 'area100m2', 'empty2020', 'empty2050'], rows: [...agg.byCity].map(([k, { sums: s }]) => [k.split(':')[1], s.cells, s.area, s.empty2020, s.empty2050]) });
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, cells: c.sums.cells, ...view(c.sums) }))));
  run.write('evidence/summary.json', { metricKey: 'uninhabited-land-share', formula, national: view(agg.national), areaComparison: off });
  writeMetricValues(run, 'uninhabited-land-share', '2020', PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!) })), { rows: cities, value: share });
  chartData(run, 'uninhabited-land-share', { year: '2020', label: '人が住んでいない土地の割合', subtitle: '500m区画で数えた面積・2020年', unit: '%', scheme: 'Greens', formula, values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.empty2020!, agg.byPref.get(p.code)!.area!)!])) });
  run.finish();
}

const kinds: Record<string, () => Promise<void>> = { weighted, uninhabited };
const main = kinds[process.argv[2] ?? ''];
ensure(main, `種類は ${Object.keys(kinds).join(' / ')}`);
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
