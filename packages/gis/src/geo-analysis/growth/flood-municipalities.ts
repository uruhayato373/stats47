/**
 * 洪水浸水想定区域に住む人口の割合を市区町村と年齢で分ける。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/flood-municipalities.ts
 * 区域の内外は公開中の地域分析 population-flood-risk の判定 (1km 区画の中心点・想定最大規模) をそのまま使い、作り直さない。
 */
import { spanningAssigner } from './city-polygons';
import { PREFS, R2, aggregator, chartData, csv, ensure, pct, people, readCells, startRun, type Sums } from './common';
import { MIN_CELLS, censusPopulation, municipalityRows, writeMetricValues } from './municipalities';

const METRIC = 'flood-zone-population-share';
const FIELDS = ['PTN_2020', 'PTN_2050', 'PT00_2025', 'PTA_2025', 'PTD_2025', 'PT00_2050', 'PTD_2050'] as const;

interface Detail { areaCode: string; generatedAt: string; summary: { population2020: number; exposedPopulation2020: number }; meshes: [string, number, number, number, number, number, number, number][] }

async function main() {
  const run = startRun('geo-flood-zone-population-municipalities');
  const read = async <T>(key: string) => JSON.parse((await run.fetchInput(`${R2}/${key}`)).toString('utf8')) as T;
  const item = await read<{ generatedAt: string; rows: { areaCode: string; values: Record<string, number> }[] }>('app/geo/population-flood-risk/item.json');
  const agg = aggregator();
  const assign = await spanningAssigner(run);
  for (const pref of PREFS) {
    const detail = await read<Detail>(`app/geo/population-flood-risk/pref/${pref.code}.json`);
    run.check(`${pref.code}: 県の途中の値は公開中の集計と同じ版`, detail.areaCode === pref.areaCode && detail.generatedAt === item.generatedAt);
    // 同じ番号の区画が市区町村の境で 2 行に分かれることがあるので、番号ごとの判定にまとめる。
    const depth = new Map<string, number>();
    for (const m of detail.meshes) {
      ensure(!depth.has(m[0]) || depth.get(m[0]) === m[7], `${pref.code} ${m[0]}: 判定が 1 つに決まらない`);
      depth.set(m[0], m[7]);
    }
    const cells = (await readCells(run, 'mesh1000r6', pref.code, FIELDS)).map((c) => ({ ...c, city: assign(c) }));
    run.check(`${pref.code}: 人口の区画と判定の区画が過不足なく一致`, cells.length === detail.meshes.length && cells.every((c) => depth.has(c.code)), { cells: cells.length, judged: detail.meshes.length });
    const rows: (string | number)[][] = [];
    for (const c of cells) {
      const rank = depth.get(c.code)!;
      const values: Sums = { cells: 1, cellsIn: rank > 0 ? 1 : 0 };
      for (const f of FIELDS) {
        values[f] = c.v[f]!;
        values[`in_${f}`] = rank > 0 ? c.v[f]! : 0;
        values[`out_${f}`] = rank > 0 ? 0 : c.v[f]!;
      }
      values.deep_PTN_2020 = rank >= 3 ? c.v.PTN_2020! : 0;
      agg.push(pref.code, c.city, values);
      rows.push([c.code, c.city, rank, ...FIELDS.map((f) => c.v[f]!)]);
    }
    const s = agg.byPref.get(pref.code)!;
    run.check(`${pref.code}: 区域内と総数の人口が公開中の集計と一致`, Math.abs(people(s.in_PTN_2020!) - detail.summary.exposedPopulation2020) <= 1 && Math.abs(people(s.PTN_2020!) - detail.summary.population2020) <= 1);
    run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'cityCode', 'depthRank', ...FIELDS.map((f) => `${f}x10000`)], rows });
  }
  agg.verify(run);
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(agg.national.PTN_2020!) - 126_146_099) <= 1);
  for (const f of FIELDS) run.check(`${f}: 区域内 + 区域外 = 人口`, agg.national[`in_${f}`]! + agg.national[`out_${f}`]! === agg.national[f]);

  const view = (s: Sums) => ({
    pop2020: people(s.PTN_2020!), in2020: people(s.in_PTN_2020!), inPct2020: pct(s.in_PTN_2020!, s.PTN_2020!),
    deep3mPct2020: pct(s.deep_PTN_2020!, s.PTN_2020!),
    pop2050: people(s.PTN_2050!), in2050: people(s.in_PTN_2050!), inPct2050: pct(s.in_PTN_2050!, s.PTN_2050!),
    old75In2025: people(s.in_PTD_2025!), old75InPct2025: pct(s.in_PTD_2025!, s.PTD_2025!),
    childInPct2025: pct(s.in_PTA_2025!, s.PTA_2025!), allInPct2025: pct(s.in_PT00_2025!, s.PT00_2025!),
    agingInside2025: pct(s.in_PTD_2025!, s.in_PT00_2025!), agingOutside2025: pct(s.out_PTD_2025!, s.out_PT00_2025!),
    old75In2050: people(s.in_PTD_2050!), agingInside2050: pct(s.in_PTD_2050!, s.in_PT00_2050!), agingOutside2050: pct(s.out_PTD_2050!, s.out_PT00_2050!),
  });
  const share = (s: Sums) => (s.PTN_2020 === 0 ? null : Number(((s.in_PTN_2020! / s.PTN_2020!) * 100).toFixed(3)));
  const { rows: cities, unnamedPopulation } = municipalityRows(run, agg, 'PTN_2020', MIN_CELLS, await censusPopulation(run));
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, spanningShare: c.spanningShare, cells: c.sums.cells, cellsIn: c.sums.cellsIn, ...view(c.sums) }))));
  run.write('evidence/summary.json', { metricKey: METRIC, national: view(agg.national), analysisGeneratedAt: item.generatedAt, unnamedCodePopulation: unnamedPopulation });
  writeMetricValues(run, METRIC, '2020', PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!)! })), { rows: cities, value: share });
  chartData(run, 'flood-zone-elderly-share', {
    year: '2025', label: '洪水浸水想定区域に住む75歳以上の割合', subtitle: '2025年の推計人口・想定最大規模', unit: '%', scheme: 'Blues',
    formula: '区域に中心点が入る1km区画の75歳以上推計人口(2025年) ÷ 県の75歳以上推計人口(2025年)。',
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.in_PTD_2025!, agg.byPref.get(p.code)!.PTD_2025!)!])),
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
