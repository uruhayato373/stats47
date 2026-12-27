/**
 * 2050 年に、駅の周りの人口はどうなるか。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/station-outlook.ts
 * 駅 (N02-25、同じ駅の路線・会社の違いはグループコードで 1 駅) から 1km 以内に中心がある 500m 区画 (m500r6-24) の人口を足し、2020 年と 2050 年を比べる。
 * 駅は 2025 年度のまま固定する。隣の駅と円が重なるので、駅ごとの人口を足しても県の人口にはならない。
 */
import { to2DigitPrefCode } from '@stats47/area';

import { cityLocator } from './city-polygons';
import { PREFS, aggregator, chartData, csv, metres, pct, people, railwayStations, readCells, startRun, type Cell, type Sums } from './common';
import { municipalityRows, writeMetricValues } from './municipalities';

const METRIC = 'railway-station-population-halving-share';
const SLUG = 'geo-railway-station-area-2050';
/** 先頭が指標の半径 (m)。 */
const RADII = [1_000, 2_000];
/** 2020 年の圏内人口がこれより少ない駅は、数人の増減で割合が大きく動くので比べない。 */
const MIN_POPULATION = 200;
/** 市区町村の順位に使う最少の駅数。 */
const MIN_STATIONS = 3;

async function main() {
  const run = startRun(SLUG);
  const D = 0.05;
  const grid = new Map<string, Cell[]>();
  let national = 0;
  for (const pref of PREFS)
    for (const c of await readCells(run, 'm500r6', pref.code, ['PTN_2020', 'PTN_2050'])) {
      national += c.v.PTN_2020!;
      const key = `${Math.floor(c.x / D)}:${Math.floor(c.y / D)}`;
      const list = grid.get(key);
      if (list) list.push(c);
      else grid.set(key, [c]);
    }
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(national) - 126_146_099) <= 1);

  const groups = new Map<string, Awaited<ReturnType<typeof railwayStations>>>();
  for (const s of await railwayStations(run)) groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  const { polygons, locate } = await cityLocator(run);
  const stations = [...groups].map(([group, list]) => {
    const at = list.find((s) => s.code === group) ?? list[0]!;
    const city = locate(at.x, at.y).code;
    const sums = RADII.map(() => [0, 0] as [number, number]);
    const [ci, cj] = [Math.floor(at.x / D), Math.floor(at.y / D)];
    for (let i = ci - 1; i <= ci + 1; i += 1)
      for (let j = cj - 1; j <= cj + 1; j += 1)
        for (const c of grid.get(`${i}:${j}`) ?? []) {
          const d = metres(at.x, at.y, c.x, c.y);
          RADII.forEach((r, n) => { if (d <= r) { sums[n]![0] += c.v.PTN_2020!; sums[n]![1] += c.v.PTN_2050!; } });
        }
    return { group, name: at.name, lines: [...new Set(list.map((s) => `${s.operator} ${s.line}`))], city, pref: to2DigitPrefCode(city), sums };
  });
  const state = ([before, after]: [number, number]) => (people(before) < MIN_POPULATION ? 'small' : after * 2 <= before ? 'half' : after >= before ? 'grow' : 'shrink');
  const agg = aggregator();
  const KINDS = ['small', 'half', 'shrink', 'grow'] as const;
  // 駅の無い市区町村も 0 駅の行を持つ。
  for (const code of new Set(polygons.map((p) => p.code))) agg.push(to2DigitPrefCode(code), code, { cells: 1, stations: 0, ...Object.fromEntries(RADII.flatMap((r) => KINDS.map((k) => [`${k}_${r}`, 0]))) });
  for (const s of stations) {
    const values: Sums = { cells: 0, stations: 1 };
    RADII.forEach((r, n) => { for (const k of KINDS) values[`${k}_${r}`] = state(s.sums[n]!) === k ? 1 : 0; });
    agg.push(s.pref, s.city, values);
  }
  agg.verify(run);
  for (const r of RADII) run.check(`${r}m: 4 つの分類の和 = 全駅`, KINDS.reduce((t, k) => t + agg.national[`${k}_${r}`]!, 0) === stations.length, { stations: stations.length });
  // 索引を使わない総当たりと、固定間隔の駅で照合する。
  const cells = [...grid.values()].flat();
  const sample = stations.filter((_, i) => i % 1_500 === 0);
  const [x0] = RADII;
  run.check(`圏内の人口が総当たりと一致 (${sample.length} 駅)`, sample.every((s) => {
    const at = groups.get(s.group)!.find((q) => q.code === s.group) ?? groups.get(s.group)![0]!;
    return cells.reduce((t, c) => t + (metres(at.x, at.y, c.x, c.y) <= x0! ? c.v.PTN_2020! : 0), 0) === s.sums[0]![0];
  }));

  const main = RADII[0]!;
  const compared = (s: Sums, r = main) => s.stations! - s[`small_${r}`]!;
  const share = (s: Sums) => (compared(s) === 0 ? null : Number(((s[`half_${main}`]! / compared(s)) * 100).toFixed(3)));
  const view = (s: Sums) => ({ stations: s.stations, compared: compared(s), half: s[`half_${main}`], halfPct: pct(s[`half_${main}`]!, compared(s)), grow: s[`grow_${main}`], growPct: pct(s[`grow_${main}`]!, compared(s)) });
  const { rows } = municipalityRows(run, agg, 'cells', 0);
  const nameOf = new Map(rows.map((r) => [r.code, r.name]));
  const cities = rows.map((c) => ({ ...c, excluded: compared(c.sums) < MIN_STATIONS ? `比べられる駅が${MIN_STATIONS}駅未満` : '' }));
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, ...view(c.sums) }))));
  run.write('evidence/stations.csv', csv(stations.filter((s) => state(s.sums[0]!) !== 'small').map((s) => {
    const [before, after] = s.sums[0]!;
    return { group: s.group, name: s.name, lines: s.lines.join('・'), pref: s.pref, cityCode: s.city, cityName: nameOf.get(s.city) ?? '', around2020: people(before), around2050: people(after), changePct: Math.round((after / before - 1) * 1000) / 10 };
  }).sort((a, b) => a.pref.localeCompare(b.pref) || a.changePct - b.changePct || a.group.localeCompare(b.group))));
  run.write('evidence/summary.json', {
    metricKey: METRIC, national: view(agg.national), minimumPopulation: MIN_POPULATION,
    sensitivity: RADII.map((r) => ({ metres: r, compared: compared(agg.national, r), halfPct: pct(agg.national[`half_${r}`]!, compared(agg.national, r)), growPct: pct(agg.national[`grow_${r}`]!, compared(agg.national, r)),
      top5: PREFS.map((p) => ({ name: p.name, value: pct(agg.byPref.get(p.code)![`half_${r}`]!, compared(agg.byPref.get(p.code)!, r))! })).sort((a, b) => b.value - a.value).slice(0, 5) })),
  });
  writeMetricValues(run, METRIC, '2050', PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!)! })), { rows: cities, value: share });
  chartData(run, 'station-population-halving-share', {
    year: '2050', label: '1km圏の人口が2050年に半分以下になる駅の割合', subtitle: '駅は2025年度のまま・2020年と比較', unit: '%', formula: `駅(N02-25)から1km以内の500m区画の人口が2050年に2020年の半分以下になる駅の数 ÷ 2020年に1km以内に${MIN_POPULATION}人以上が住む駅の数。`,
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)![`half_${main}`]!, compared(agg.byPref.get(p.code)!))!])),
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
