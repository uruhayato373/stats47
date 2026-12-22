/**
 * 問2: 2050 年に医療機関から遠い人は増えるか。
 *   node --import tsx packages/gis/src/geo-analysis/growth/medical-access.ts
 * 500m 区画の中心から最寄りの病院・診療所 (P04-20、歯科を除く。2020 年のまま固定) が 2km を超える区画の人口。
 */
import { PREFS, aggregator, chartData, csv, nearestIndex, pct, people, prefecturePoints, readCells, startRun, verifyNearest } from './common';

async function main() {
const run = startRun('geo-medical-access-2050');
const facilities = await prefecturePoints(run, 'P04', '20');
const medical = facilities.filter((f) => [1, 2].includes(Number(f.p.facilityType)));
const hospitals = facilities.filter((f) => Number(f.p.facilityType) === 1);
run.check('病院は病院・診療所の内数', hospitals.length > 0 && hospitals.length < medical.length, { hospitals: hospitals.length, medical: medical.length });

const nearAny = nearestIndex(medical);
const nearHospital = nearestIndex(hospitals);
// [名前, 対象, 距離 m]。先頭が本値。4km は無医地区の半径にそろえた線。
const LINES: [string, 'any' | 'hospital', number][] = [
  ['km2', 'any', 2000],
  ['km1', 'any', 1000],
  ['km4', 'any', 4000],
  ['hosp4', 'hospital', 4000],
];
const BASES = [
  ['total2020', 'PTN_2020'],
  ['total2050', 'PTN_2050'],
  ['old2025', 'PTD_2025'],
  ['old2050', 'PTD_2050'],
] as const;
const agg = aggregator();
const sample: { x: number; y: number; d: number }[] = [];
let seen = 0;
for (const pref of PREFS) {
  const cells = await readCells(run, 'm500r6', pref.code, BASES.map((b) => b[1]));
    // 別の原典 (1km メッシュ) との照合。
    const coarse = await readCells(run, 'mesh1000r6', pref.code, ['PTN_2020', 'PTN_2050']);
    for (const field of ['PTN_2020', 'PTN_2050']) {
      const sum = (list: typeof cells) => list.reduce((s, c) => s + c.v[field]!, 0);
      run.check(`${pref.code} ${field}: 500m の和 = 1km の和`, Math.abs(sum(cells) - sum(coarse)) <= 10_000);
    }
  const rows: number[][] = [];
  for (const c of cells) {
    const d = { any: nearAny(c.x, c.y), hospital: nearHospital(c.x, c.y) };
    if (seen % 2000 === 0) sample.push({ x: c.x, y: c.y, d: d.any });
    seen += 1;
    const values: Record<string, number> = { cells: 1 };
    for (const [base, field] of BASES) {
      values[base] = c.v[field]!;
      for (const [line, target, limit] of LINES) {
        values[`${line}_far_${base}`] = d[target] > limit ? c.v[field]! : 0;
        values[`${line}_near_${base}`] = d[target] <= limit ? c.v[field]! : 0;
      }
    }
    agg.push(pref.code, c.city, values);
    rows.push([Number(c.code), Math.round(d.any), Math.round(d.hospital), ...BASES.map((b) => c.v[b[1]]!)]);
  }
  run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'clinicM', 'hospitalM', ...BASES.map((b) => `${b[1]}x10000`)], rows });
  console.log(pref.code, cells.length);
}
verifyNearest(run, '病院・診療所', medical, sample);
agg.verify(run);
run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(agg.national.total2020!) - 126_146_099) <= 1);
for (const [line] of LINES)
  for (const [base] of BASES)
    run.check(`${line} ${base}: 遠い+近い = 人口`, agg.national[`${line}_far_${base}`]! + agg.national[`${line}_near_${base}`]! === agg.national[base]);

const view = (s: Record<string, number>) => ({
  pop2020: people(s.total2020!),
  pop2050: people(s.total2050!),
  far2020: people(s.km2_far_total2020!),
  far2050: people(s.km2_far_total2050!),
  farChange: people(s.km2_far_total2050!) - people(s.km2_far_total2020!),
  farSharePct2020: pct(s.km2_far_total2020!, s.total2020!),
  farSharePct2050: pct(s.km2_far_total2050!, s.total2050!),
  farOld75_2025: people(s.km2_far_old2025!),
  farOld75_2050: people(s.km2_far_old2050!),
});
const prefRows = PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }));
const cityRows = agg.cities().map(({ pref, prefName, code, name, spanning, sums }) => ({
  pref, prefName, code, name,
  referenceOnly: spanning || code === '07999' || people(sums.total2020!) < 1000,
  cells: sums.cells,
  ...view(sums),
}));
const sensitivity = LINES.map(([line, target, limit]) => ({
  line, target, metres: limit,
  ...Object.fromEntries(BASES.flatMap(([base]) => [
    [`far_${base}`, people(agg.national[`${line}_far_${base}`]!)],
    [`farPct_${base}`, pct(agg.national[`${line}_far_${base}`]!, agg.national[base]!)],
  ])),
  prefecturesWithMoreFar2050: PREFS.filter((p) => agg.byPref.get(p.code)![`${line}_far_total2050`]! > agg.byPref.get(p.code)![`${line}_far_total2020`]!).map((p) => p.name),
  prefecturesWithMoreFarOld2050: PREFS.filter((p) => agg.byPref.get(p.code)![`${line}_far_old2050`]! > agg.byPref.get(p.code)![`${line}_far_old2025`]!).map((p) => p.name),
}));
run.write('evidence/prefectures.csv', csv(prefRows));
run.write('evidence/municipalities.csv', csv(cityRows));
run.write('evidence/summary.json', { national: view(agg.national), sensitivity, counts: { hospitals: hospitals.length, hospitalsAndClinics: medical.length, populatedCells: seen } });
chartData(run, 'medical-far-share-2050', {
  year: '2050',
      label: '2050年に病院・診療所から2km超に住む人の割合',
  subtitle: '医療機関は2020年のまま・直線距離',
  unit: '%',
  formula: '500m区画の中心から最寄りの病院・診療所(歯科を除く)が2km超の区画の2050年推計人口 ÷ 県の2050年推計人口。',
  values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.km2_far_total2050!, agg.byPref.get(p.code)!.total2050!)!])),
});
run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
