/**
 * 傾いた土地・標高の高い土地に住む人口の割合。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/terrain-population.ts <slope|elevation>
 * 標高・傾斜度3次メッシュ (G04-a-11) と 1km メッシュ人口 (mesh1000r6-24) を同じ番号で結ぶ。人口は按分しない。
 */
import { spanningAssigner } from './city-polygons';
import { PREFS, R2, aggregator, chartData, csv, ensure, pct, people, readCells, startRun, type Sums } from './common';
import { MIN_CELLS, censusPopulation, municipalityRows, writeMetricValues } from './municipalities';

const FIELDS = ['PTN_2020', 'PTN_2050', 'PT00_2025', 'PTD_2025'];
const SPECS = {
  slope: {
    slug: 'geo-sloping-land-population', metricKey: 'sloping-land-population-share', chart: 'sloping-land-share', column: 'G04a_010', lines: [5, 3, 8, 10], unit: '度',
    label: '平均の傾きが5度以上の土地に住む人の割合', subtitle: '1km区画の平均傾斜・2020年',
    formula: '平均傾斜角度(G04-a-11)が5度以上の1km区画の2020年人口 ÷ 県の2020年人口。',
  },
  elevation: {
    slug: 'geo-high-elevation-population', metricKey: 'high-elevation-population-share', chart: 'high-elevation-share', column: 'G04a_002', lines: [300, 100, 200, 500], unit: 'm',
    label: '標高300m以上の土地に住む人の割合', subtitle: '1km区画の平均標高・2020年',
    formula: '平均標高(G04-a-11)が300m以上の1km区画の2020年人口 ÷ 県の2020年人口。',
  },
};

async function main() {
  const spec = SPECS[process.argv[2] as keyof typeof SPECS];
  ensure(spec, `種類は ${Object.keys(SPECS).join(' / ')}`);
  const run = startRun(spec.slug);
  const list = JSON.parse((await run.fetchInput(`${R2}/app/geo/datasets/G04-a/item.json`)).toString('utf8')) as { assets: { key: string }[] };
  run.check('標高・傾斜度メッシュの 1 次メッシュが 176 枚そろう', list.assets.length === 176);
  /** 1km 区画の番号 → 値の 10 倍 (原典は小数 1 桁)。不明は null。 */
  const terrain = new Map<string, number | null>();
  for (const { key } of list.assets) {
    const t = JSON.parse((await run.fetchInput(`${R2}/${key}`)).toString('utf8')) as { objects: Record<string, { geometries: { properties: Record<string, string> }[] }> };
    for (const { properties: p } of Object.values(t.objects)[0]!.geometries) {
      const raw = p[spec.column]!;
      const value = raw === 'unknown' ? null : Math.round(Number(raw) * 10);
      ensure(value === null || Number.isFinite(value), `${key} ${p.G04a_001}: ${spec.column}=${raw}`);
      ensure(!terrain.has(p.G04a_001!), `${p.G04a_001}: 番号の重複`);
      terrain.set(p.G04a_001!, value);
    }
  }
  const agg = aggregator();
  const assign = await spanningAssigner(run);
  for (const pref of PREFS) {
    const rows: (string | number | null)[][] = [];
    for (const c of await readCells(run, 'mesh1000r6', pref.code, FIELDS)) {
      const value = terrain.get(c.code) ?? null;
      const values: Sums = { cells: 1, unknown: value === null ? c.v.PTN_2020! : 0, weighted: value === null ? 0 : value * Math.round(c.v.PTN_2020! / 1000), known: value === null ? 0 : Math.round(c.v.PTN_2020! / 1000) };
      for (const f of FIELDS) {
        values[f] = c.v[f]!;
        for (const line of spec.lines) values[`over${line}_${f}`] = value !== null && value >= line * 10 ? c.v[f]! : 0;
      }
      const city = assign(c);
      agg.push(pref.code, city, values);
      rows.push([c.code, city, value === null ? null : value / 10, ...FIELDS.map((f) => c.v[f]!)]);
    }
    run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'cityCode', spec.column, ...FIELDS.map((f) => `${f}x10000`)], rows });
  }
  agg.verify(run);
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(agg.national.PTN_2020!) - 126_146_099) <= 1);
  run.check('値が不明な区画の人口が全国の 0.01% 未満', agg.national.unknown! / agg.national.PTN_2020! < 0.0001, { people: people(agg.national.unknown!) });
  run.check('線を上げるほど人口が減る', FIELDS.every((f) => {
    const sorted = [...spec.lines].sort((a, b) => a - b).map((l) => agg.national[`over${l}_${f}`]!);
    return sorted.every((v, i) => i === 0 || v <= sorted[i - 1]!);
  }));

  const main = spec.lines[0]!;
  const view = (s: Sums) => ({
    base: people(s.PTN_2020!), over: people(s[`over${main}_PTN_2020`]!), overPct: pct(s[`over${main}_PTN_2020`]!, s.PTN_2020!),
    mean: s.known === 0 ? null : Math.round(s.weighted! / s.known!) / 10,
    ...Object.fromEntries(spec.lines.slice(1).map((l) => [`overPct_${l}`, pct(s[`over${l}_PTN_2020`]!, s.PTN_2020!)])),
    over2050: people(s[`over${main}_PTN_2050`]!), overPct2050: pct(s[`over${main}_PTN_2050`]!, s.PTN_2050!),
    old75Over2025: people(s[`over${main}_PTD_2025`]!), old75OverPct2025: pct(s[`over${main}_PTD_2025`]!, s.PTD_2025!), allOverPct2025: pct(s[`over${main}_PT00_2025`]!, s.PT00_2025!),
  });
  const share = (s: Sums) => (s.PTN_2020 === 0 ? null : Number(((s[`over${main}_PTN_2020`]! / s.PTN_2020!) * 100).toFixed(3)));
  const { rows: cities, unnamedPopulation } = municipalityRows(run, agg, 'PTN_2020', MIN_CELLS, await censusPopulation(run));
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, spanningShare: c.spanningShare, cells: c.sums.cells, ...view(c.sums) }))));
  run.write('evidence/summary.json', {
    metricKey: spec.metricKey, formula: spec.formula, national: view(agg.national), unnamedCodePopulation: unnamedPopulation,
    sensitivity: spec.lines.map((line) => ({ line, unit: spec.unit, population: people(agg.national[`over${line}_PTN_2020`]!), pct: pct(agg.national[`over${line}_PTN_2020`]!, agg.national.PTN_2020!),
      top5: PREFS.map((p) => ({ name: p.name, value: pct(agg.byPref.get(p.code)![`over${line}_PTN_2020`]!, agg.byPref.get(p.code)!.PTN_2020!)! })).sort((a, b) => b.value - a.value).slice(0, 5) })),
  });
  writeMetricValues(run, spec.metricKey, '2020', PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!)! })), { rows: cities, value: share });
  chartData(run, spec.chart, { year: '2020', label: spec.label, subtitle: spec.subtitle, unit: '%', scheme: 'Greens', formula: spec.formula,
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)![`over${main}_PTN_2020`]!, agg.byPref.get(p.code)!.PTN_2020!)!])) });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
