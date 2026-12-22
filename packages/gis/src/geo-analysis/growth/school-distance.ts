/**
 * 問3: 学校から遠い子どもはどこに残るか。
 *   node --import tsx packages/gis/src/geo-analysis/growth/school-distance.ts
 * 500m 区画の中心から最寄りの公立の学校 (P29-23。2023 年のまま固定) までの直線距離が
 * 小学校 4km・中学校 6km (義務教育諸学校等の施設費の国庫負担等に関する法律施行令 4 条の通学距離の目安) を超える区画の子ども。
 */
import { PREFS, aggregator, chartData, csv, nearestIndex, pct, people, prefecturePoints, readCells, startRun, verifyNearest } from './common';

async function main() {
const run = startRun('geo-school-distance-children');
const schools = await prefecturePoints(run, 'P29', '23');
const open = schools.filter((s) => String(s.p.P29_007) !== '2');
// 管理者コード 2=都道府県, 3=市区町村 を公立とする (1=国, 4=民間, 0=その他 は学区を持たない)。
const isPublic = (s: (typeof schools)[number]) => ['2', '3'].includes(String(s.p.P29_006));
const ELEMENTARY = ['16001', '16014'];
const MIDDLE = ['16002', '16003', '16014'];
const of = (classes: string[], publicOnly: boolean) => open.filter((s) => classes.includes(String(s.p.P29_003)) && (!publicOnly || isPublic(s)));
const sets = { es: of(ELEMENTARY, true), jh: of(MIDDLE, true), esAll: of(ELEMENTARY, false), jhAll: of(MIDDLE, false) };
run.check('公立は全設置者の内数', sets.es.length < sets.esAll.length && sets.jh.length < sets.jhAll.length, Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, v.length])));
const index = Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, nearestIndex(v)])) as Record<keyof typeof sets, (x: number, y: number) => number>;

// [名前, 学校の集合, 距離 m, 子どもの年齢]
const LINES: [string, keyof typeof sets, number, '0509' | '1014'][] = [
  ['es4', 'es', 4000, '0509'],
  ['es2', 'es', 2000, '0509'],
  ['es4all', 'esAll', 4000, '0509'],
  ['jh6', 'jh', 6000, '1014'],
  ['jh3', 'jh', 3000, '1014'],
  ['jh6all', 'jhAll', 6000, '1014'],
];
const FIELD = { '0509': 'PT02', '1014': 'PT03' } as const;
const YEARS = ['2025', '2050'] as const;
const agg = aggregator();
const sample: { x: number; y: number; d: number }[] = [];
let seen = 0;
for (const pref of PREFS) {
  const cells = await readCells(run, 'm500r6', pref.code, ['PT02_2025', 'PT03_2025', 'PT02_2050', 'PT03_2050']);
  const rows: number[][] = [];
  for (const c of cells) {
    const d = { es: index.es(c.x, c.y), jh: index.jh(c.x, c.y), esAll: index.esAll(c.x, c.y), jhAll: index.jhAll(c.x, c.y) };
    if (seen % 2000 === 0) sample.push({ x: c.x, y: c.y, d: d.es });
    seen += 1;
    const values: Record<string, number> = { cells: 1 };
    for (const year of YEARS) {
      for (const age of ['0509', '1014'] as const) values[`c${age}_${year}`] = c.v[`${FIELD[age]}_${year}`]!;
      for (const [line, set, limit, age] of LINES) {
        const n = c.v[`${FIELD[age]}_${year}`]!;
        values[`${line}_far_${year}`] = d[set] > limit ? n : 0;
        values[`${line}_near_${year}`] = d[set] <= limit ? n : 0;
      }
    }
    agg.push(pref.code, c.city, values);
    rows.push([Number(c.code), Math.round(d.es), Math.round(d.jh), c.v.PT02_2025!, c.v.PT02_2050!, c.v.PT03_2025!, c.v.PT03_2050!]);
  }
  run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'publicElementaryM', 'publicJuniorHighM', 'age5to9_2025x10000', 'age5to9_2050x10000', 'age10to14_2025x10000', 'age10to14_2050x10000'], rows });
  console.log(pref.code, cells.length);
}
verifyNearest(run, '公立小学校', sets.es, sample);
agg.verify(run);
for (const [line, , , age] of LINES)
  for (const year of YEARS)
    run.check(`${line} ${year}: 遠い+近い = 子ども`, agg.national[`${line}_far_${year}`]! + agg.national[`${line}_near_${year}`]! === agg.national[`c${age}_${year}`]);

const view = (s: Record<string, number>) => ({
  age5to9_2025: people(s.c0509_2025!),
  age5to9_2050: people(s.c0509_2050!),
  esFar4km_2025: people(s.es4_far_2025!),
  esFar4km_2050: people(s.es4_far_2050!),
  esFarPct_2025: pct(s.es4_far_2025!, s.c0509_2025!),
  esFarPct_2050: pct(s.es4_far_2050!, s.c0509_2050!),
  age10to14_2025: people(s.c1014_2025!),
  age10to14_2050: people(s.c1014_2050!),
  jhFar6km_2025: people(s.jh6_far_2025!),
  jhFar6km_2050: people(s.jh6_far_2050!),
  jhFarPct_2025: pct(s.jh6_far_2025!, s.c1014_2025!),
  jhFarPct_2050: pct(s.jh6_far_2050!, s.c1014_2050!),
});
const prefRows = PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }));
const cityRows = agg.cities().map(({ pref, prefName, code, name, spanning, sums }) => ({
  pref, prefName, code, name,
  referenceOnly: spanning || code === '07999' || people(sums.c0509_2025!) < 100,
  cells: sums.cells,
  ...view(sums),
}));
const sensitivity = LINES.map(([line, set, limit, age]) => ({
  line, schools: set, metres: limit, ages: age,
  far2025: people(agg.national[`${line}_far_2025`]!),
  farPct2025: pct(agg.national[`${line}_far_2025`]!, agg.national[`c${age}_2025`]!),
  far2050: people(agg.national[`${line}_far_2050`]!),
  farPct2050: pct(agg.national[`${line}_far_2050`]!, agg.national[`c${age}_2050`]!),
}));
run.write('evidence/prefectures.csv', csv(prefRows));
run.write('evidence/municipalities.csv', csv(cityRows));
run.write('evidence/summary.json', { national: view(agg.national), sensitivity, counts: { p29Features: schools.length, closedExcluded: schools.length - open.length, publicElementary: sets.es.length, publicJuniorHigh: sets.jh.length, populatedCells: seen } });
chartData(run, 'school-far-elementary-2050', {
  year: '2050',
      label: '公立小学校から4km超に住む5〜9歳の割合(2050年)',
  subtitle: '学校は2023年のまま・直線距離',
  unit: '%',
  formula: '500m区画の中心から最寄りの公立小学校・義務教育学校が4km超の区画の2050年推計5〜9歳人口 ÷ 県の2050年推計5〜9歳人口。',
  values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.es4_far_2050!, agg.byPref.get(p.code)!.c0509_2050!)!])),
});
run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
