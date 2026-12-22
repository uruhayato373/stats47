/**
 * 問1: 老後に車なしで暮らせる町はどこか。
 *   node --import tsx packages/gis/src/geo-analysis/growth/car-free.ts
 * 500m 区画の中心から、駅 (N02-25) 800m 以内またはバス停 (P11-22) 300m 以内、かつ
 * 病院・診療所 (P04-20、歯科を除く) 800m 以内を満たす区画の 75 歳以上人口 (m500r6-24 の 2025・2050 年推計)。
 */
import { PREFS, R2, aggregator, chartData, csv, nearestIndex, pct, people, prefecturePoints, readCells, startRun, topoPoints, verifyNearest } from './common';

async function main() {
const run = startRun('geo-car-free-elderly');
const stations = topoPoints(await run.fetchInput(`${R2}/gis/mlit-ksj/N02/25/N02-25_Station.topojson`));
const stops = await prefecturePoints(run, 'P11', '22');
const facilities = await prefecturePoints(run, 'P04', '20');
const medical = facilities.filter((f) => [1, 2].includes(Number(f.p.facilityType)));
const dental = facilities.filter((f) => Number(f.p.facilityType) === 3);
run.check('医療機関の分類 (病院+診療所+歯科) = 全件', medical.length + dental.length === facilities.length, { all: facilities.length, medical: medical.length });

const station = nearestIndex(stations);
const bus = nearestIndex(stops);
const clinic = nearestIndex(medical);
// [駅, バス停, 医療] の距離の線 (m)。先頭が本値、残りは感度。
const LINES: [string, number, number, number][] = [
  ['base', 800, 300, 800],
  ['bus500', 800, 500, 800],
  ['med500', 800, 300, 500],
  ['med1500', 800, 300, 1500],
  ['loose', 1000, 500, 1000],
];
const agg = aggregator();
const samples: { s: { x: number; y: number; d: number }[]; b: { x: number; y: number; d: number }[]; m: { x: number; y: number; d: number }[] } = { s: [], b: [], m: [] };
let seen = 0;
  // バス停の位置の 500m 区画 (無人なら隣の区画) の市区町村へ、バス停を数える。
  const cellCity = new Map<string, string>();
  const gridKey = (x: number, y: number, dx = 0, dy = 0) => `${Math.floor(x * 160) + dx}:${Math.floor(y * 240) + dy}`;
let secretAged = 0;
  let popAll = 0;
  let popSecret = 0;
for (const pref of PREFS) {
  const cells = await readCells(run, 'm500r6', pref.code, ['PTN_2020', 'PTN_2025', 'PTN_2050', 'PTD_2025', 'PTD_2050', 'PTA_2025', 'PTB_2025', 'PTC_2025']);
  const total = (field: string) => cells.reduce((s, c) => s + c.v[field]!, 0);
  // 秘匿区画の年齢別人口は県内の合算先へ足されるので、県計は総数と一致する (丸め 1 人以内)。
  run.check(`${pref.code}: 年齢3区分の和 = 総数 (2025)`, Math.abs(total('PTA_2025') + total('PTB_2025') + total('PTC_2025') - total('PTN_2025')) <= 10_000);
  const rows: number[][] = [];
  for (const c of cells) {
    const ds = station(c.x, c.y);
    const db = bus(c.x, c.y);
    const dm = clinic(c.x, c.y);
    if (seen % 2000 === 0) {
      samples.s.push({ x: c.x, y: c.y, d: ds });
      samples.b.push({ x: c.x, y: c.y, d: db });
      samples.m.push({ x: c.x, y: c.y, d: dm });
    }
    seen += 1;
    if (c.secret) secretAged += 1;
    cellCity.set(gridKey(c.x, c.y), `${pref.code}:${c.city}`);
    popAll += c.v.PTN_2025!;
    if (c.secret) popSecret += c.v.PTN_2025!;
    const values: Record<string, number> = {
      cells: 1,
      p75: c.v.PTD_2025!,
      p75_2050: c.v.PTD_2050!,
      all: c.v.PTN_2020!,
      allBoth: (ds <= 800 || db <= 300) && dm <= 800 ? c.v.PTN_2020! : 0,
    };
    for (const [name, s, b, m] of LINES) {
      const transit = ds <= s || db <= b;
      const med = dm <= m;
      const group = transit && med ? 'both' : transit ? 'transitOnly' : med ? 'medOnly' : 'neither';
      for (const g of ['both', 'transitOnly', 'medOnly', 'neither']) {
        values[`${name}_${g}`] = g === group ? c.v.PTD_2025! : 0;
        values[`${name}_${g}_2050`] = g === group ? c.v.PTD_2050! : 0;
      }
    }
    agg.push(pref.code, c.city, values);
    rows.push([Number(c.code), Math.round(ds), Math.round(db), Math.round(dm), c.v.PTD_2025!, c.v.PTD_2050!]);
  }
  run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'stationM', 'busStopM', 'medicalM', 'pop75_2025x10000', 'pop75_2050x10000'], rows });
  console.log(pref.code, cells.length);
}
const stopsByCity = new Map<string, number>();
  let unassignedStops = 0;
  for (const stop of stops) {
    const city = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([dx, dy]) => cellCity.get(gridKey(stop.x, stop.y, dx, dy))).find(Boolean);
    if (city) stopsByCity.set(city, (stopsByCity.get(city) ?? 0) + 1);
    else unassignedStops += 1;
  }
  run.check('市区町村へ数えたバス停 + 近くに居住区画が無いバス停 = 全件', [...stopsByCity.values()].reduce((s, n) => s + n, 0) + unassignedStops === stops.length, { unassignedStops });
  verifyNearest(run, '駅', stations, samples.s);
verifyNearest(run, 'バス停', stops, samples.b);
verifyNearest(run, '病院・診療所', medical, samples.m);
agg.verify(run);
for (const [name] of LINES) {
  for (const suffix of ['', '_2050']) {
    const total = ['both', 'transitOnly', 'medOnly', 'neither'].reduce((s, g) => s + agg.national[`${name}_${g}${suffix}`]!, 0);
    run.check(`${name}${suffix}: 4 区分の和 = 75歳以上人口`, total === agg.national[`p75${suffix}`]);
  }
}

const view = (s: Record<string, number>) => ({
  pop75_2025: people(s.p75!),
  pop75_2050: people(s.p75_2050!),
  both_2025: people(s.base_both!),
  bothSharePct_2025: pct(s.base_both!, s.p75!),
  neitherSharePct_2025: pct(s.base_neither!, s.p75!),
  medOnlySharePct_2025: pct(s.base_medOnly!, s.p75!),
  transitOnlySharePct_2025: pct(s.base_transitOnly!, s.p75!),
  bothSharePct_2050: pct(s.base_both_2050!, s.p75_2050!),
  both_2050: people(s.base_both_2050!),
  neither_2050: people(s.base_neither_2050!),
  neither_2025: people(s.base_neither!),
  allAgesBothSharePct_2020: pct(s.allBoth!, s.all!),
});
const prefRows = PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }));
const cityRows = agg.cities().map(({ pref, prefName, code, name, spanning, sums }) => ({
  pref, prefName, code, name,
  referenceOnly: spanning || code === '07999' || people(sums.p75!) < 1000 || !stopsByCity.has(`${pref}:${code}`),
    // 市区町村の中にバス停が 1 件も無い。バスが無いのかデータに無いのかを区別できない。
    noBusStopData: !stopsByCity.has(`${pref}:${code}`),
    busStops: stopsByCity.get(`${pref}:${code}`) ?? 0,
  cells: sums.cells,
  ...view(sums),
}));
const sensitivity = LINES.map(([name, s, b, m]) => ({
  line: name, stationM: s, busStopM: b, medicalM: m,
  bothSharePct_2025: pct(agg.national[`${name}_both`]!, agg.national.p75!),
  neitherSharePct_2025: pct(agg.national[`${name}_neither`]!, agg.national.p75!),
  top3: PREFS.map((p) => [p.name, pct(agg.byPref.get(p.code)![`${name}_both`]!, agg.byPref.get(p.code)!.p75!)!] as const).sort((a, c) => c[1] - a[1]).slice(0, 3).map((r) => r[0]).join('/'),
  bottom3: PREFS.map((p) => [p.name, pct(agg.byPref.get(p.code)![`${name}_both`]!, agg.byPref.get(p.code)!.p75!)!] as const).sort((a, c) => a[1] - c[1]).slice(0, 3).map((r) => r[0]).join('/'),
}));
run.write('evidence/prefectures.csv', csv(prefRows));
run.write('evidence/municipalities.csv', csv(cityRows));
run.write('evidence/summary.json', {
  national: view(agg.national),
  noBusStopDataMunicipalities: cityRows.filter((c) => c.noBusStopData && !c.code.includes('_')).map((c) => c.name),
  ageSecretPopulationPct2025: Math.round((popSecret / popAll) * 100_000) / 1000,
  sensitivity,
  counts: { stationFeatures: stations.length, busStops: stops.length, medical: medical.length, dentalExcluded: dental.length, populatedCells: seen, ageSecretCells: secretAged },
});
chartData(run, 'car-free-elderly', {
  year: '2025',
      label: '75歳以上のうち駅かバス停と医療機関が近い区画に住む割合',
  subtitle: '2025年推計・直線距離。駅800mかバス停300m、かつ病院・診療所800m',
  unit: '%',
  formula: '500m区画の中心が駅800m以内またはバス停300m以内で、病院・診療所800m以内の区画の75歳以上人口 ÷ 県の75歳以上人口。',
  scheme: 'Blues',
  values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.base_both!, agg.byPref.get(p.code)!.p75!)!])),
});
run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
