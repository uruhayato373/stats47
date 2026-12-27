/**
 * 距離の指標 3 本: 200床以上の病院・高校・定期便のある空港から遠い場所に住む人口の割合。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/distance-metrics.ts <hospital|high-school|airport>
 * 500m 区画 (m500r6-24) の中心から最寄りの施設までの直線距離で分ける。施設は原典の時点のまま固定する。
 */
import { PREFECTURE_COUNT, to2DigitPrefCode } from '@stats47/area';

import { PREFS, R2, aggregator, chartData, csv, ensure, nearestPointIndex, pct, people, prefecturePoints, readCells, startRun, verifyNearest, type Run, type Sums } from './common';
import { municipalityRows, writeMetricValues } from './municipalities';

interface Facility { x: number; y: number; name: string; pref: string }
interface Spec {
  slug: string;
  metricKey: string;
  year: string;
  label: string;
  subtitle: string;
  formula: string;
  chart: string;
  /** 割合の分母にする人口の列。 */
  base: string;
  /** 参考に数える人口の列。 */
  others: string[];
  /** 線 (m)。先頭が指標の線。 */
  lines: number[];
  facilities(run: Run): Promise<Facility[]>;
}

/** 空港時系列 (N08-21) から、供用中で定期便 (ジェット・プロペラ) が就航している空港の標点を取る。 */
async function airports(run: Run): Promise<Facility[]> {
  const body = await run.fetchInput(`${R2}/gis/mlit-ksj/N08/21/national/data.topojson`);
  const t = JSON.parse(body.toString('utf8')) as { transform?: { scale: number[]; translate: number[] }; objects: Record<string, { geometries: { type: string; coordinates?: number[]; properties: Record<string, unknown> }[] }> };
  const all = Object.values(t.objects)[0]!.geometries;
  const [sx, sy] = t.transform?.scale ?? [1, 1];
  const [tx, ty] = t.transform?.translate ?? [0, 0];
  const current = (value: unknown) => String(value) === '9999';
  const flights = new Map<string, Set<string>>();
  const prefOf = new Map<string, Set<string>>();
  for (const { properties: p } of all) {
    if (!p.N08_003 || !current(p.N08_015) || String(p.N08_013) !== '1') continue;
    const name = String(p.N08_003);
    flights.set(name, (flights.get(name) ?? new Set()).add(String(p.N08_010)));
    prefOf.set(name, (prefOf.get(name) ?? new Set()).add(to2DigitPrefCode(String(p.N08_001))));
  }
  run.check('空港ごとに定期便の区分が 1 つに決まる', [...flights.values()].every((s) => s.size === 1));
  run.check('空港ごとに県が 1 つに決まる', [...prefOf.values()].every((s) => s.size === 1));
  const points = new Map<string, Omit<Facility, 'pref'>>();
  for (const g of all) {
    const p = g.properties;
    if (g.type !== 'Point' || !p.N08_019 || !current(p.N08_023) || String(p.N08_021) !== '1') continue;
    const [x, y] = g.coordinates as [number, number];
    points.set(String(p.N08_019), { x: x * sx! + tx!, y: y * sy! + ty!, name: String(p.N08_019) });
  }
  const scheduled = [...flights].filter(([, s]) => s.has('1') || s.has('2')).map(([name]) => name);
  const missing = scheduled.filter((name) => !points.has(name));
  run.check('定期便のある空港すべてに標点がある', missing.length === 0, { scheduled: scheduled.length, withoutFlights: flights.size - scheduled.length, missing });
  return scheduled.map((name) => ({ ...points.get(name)!, pref: [...prefOf.get(name)!][0]! }));
}

const SPECS: Record<string, Spec> = {
  hospital: {
    slug: 'geo-large-hospital-distance-prefectures',
    metricKey: 'large-hospital-over-10km-population-share',
    year: '2020',
    label: '200床以上の病院から10km超に住む人の割合',
    subtitle: '病院の数と場所は2020年・直線距離',
    formula: '500m区画の中心から最寄りの200床以上の病院(P04-20)が10km超の区画の2020年人口 ÷ 県の2020年人口。',
    chart: 'large-hospital-far-share',
    base: 'PTN_2020',
    others: ['PTN_2050', 'PTD_2025', 'PTD_2050'],
    lines: [10_000, 5_000, 20_000],
    async facilities(run) {
      const all = (await prefecturePoints(run, 'P04', '20')).filter((f) => Number(f.p.facilityType) === 1);
      const large = all.filter((f) => Number(f.p.beds) >= 200);
      run.check('病院の病床数がすべて正の数', all.every((f) => Number(f.p.beds) > 0), { hospitals: all.length, large: large.length });
      return large.map((f) => ({ x: f.x, y: f.y, name: String(f.p.facilityName), pref: f.pref }));
    },
  },
  'high-school': {
    slug: 'geo-high-school-distance-prefectures',
    metricKey: 'high-school-over-5km-teen-share',
    year: '2025',
    label: '高校から5km超に住む15〜19歳の割合',
    subtitle: '2025年の推計人口・高校は2023年度・直線距離',
    formula: '500m区画の中心から最寄りの高校(P29-23の高等学校・中等教育学校)が5km超の区画の15〜19歳推計人口(2025年) ÷ 県の15〜19歳推計人口(2025年)。',
    chart: 'high-school-far-share',
    base: 'PT04_2025',
    others: ['PT04_2050', 'PTN_2020'],
    lines: [5_000, 3_000, 10_000],
    async facilities(run) {
      const schools = (await prefecturePoints(run, 'P29', '23')).filter((f) => ['16003', '16004'].includes(String(f.p.P29_003)));
      const open = schools.filter((f) => String(f.p.P29_007) !== '2');
      run.check('高校・中等教育学校が 47 県すべてにある', new Set(open.map((f) => f.pref)).size === PREFECTURE_COUNT, { schools: schools.length, open: open.length });
      return open.map((f) => ({ x: f.x, y: f.y, name: String(f.p.P29_004), pref: f.pref }));
    },
  },
  airport: {
    slug: 'geo-airport-distance-prefectures',
    metricKey: 'airport-over-50km-population-share',
    year: '2020',
    label: '定期便のある空港から50km超に住む人の割合',
    subtitle: '空港は2021年度・直線距離',
    formula: '500m区画の中心から最寄りの定期便のある空港(N08-21)が50km超の区画の2020年人口 ÷ 県の2020年人口。',
    chart: 'airport-far-share',
    base: 'PTN_2020',
    others: ['PTN_2050', 'PTD_2025'],
    lines: [50_000, 30_000, 70_000, 100_000],
    facilities: airports,
  },
};

async function main() {
  const kind = process.argv[2] ?? '';
  const spec = SPECS[kind];
  ensure(spec, `種類は ${Object.keys(SPECS).join(' / ')}`);
  const run = startRun(spec.slug);
  const facilities = await spec.facilities(run);
  const nearest = nearestPointIndex(facilities);
  const fields = [spec.base, ...spec.others];
  const checked = [...new Set([...fields, 'PTN_2020'])];
  const agg = aggregator();
  /** 県ごと・市区町村ごとの、最寄り施設の名前 → 分母の人口。 */
  const byFacility = new Map<string, Map<string, number>>();
  const count = (area: string, name: string, value: number) => {
    if (!byFacility.has(area)) byFacility.set(area, new Map());
    const m = byFacility.get(area)!;
    m.set(name, (m.get(name) ?? 0) + value);
  };
  const sample: { x: number; y: number; d: number }[] = [];
  let seen = 0;
  for (const pref of PREFS) {
    const cells = await readCells(run, 'm500r6', pref.code, checked);
    // 別の原典 (1km メッシュ) との照合。
    const coarse = await readCells(run, 'mesh1000r6', pref.code, checked);
    for (const field of checked) {
      const sum = (list: typeof cells) => list.reduce((s, c) => s + c.v[field]!, 0);
      run.check(`${pref.code} ${field}: 500m の和 = 1km の和`, Math.abs(sum(cells) - sum(coarse)) <= 10_000);
    }
    const rows: (number | string)[][] = [];
    for (const c of cells) {
      const { point, d } = nearest(c.x, c.y);
      if (seen % 2000 === 0) sample.push({ x: c.x, y: c.y, d });
      seen += 1;
      const values: Sums = { cells: 1 };
      for (const field of checked) values[field] = c.v[field]!;
      for (const field of fields)
        for (const line of spec.lines) values[`far${line}_${field}`] = d > line ? c.v[field]! : 0;
      // 平均距離は 100m 単位の整数で足す (丸めの誤差なしで保存則を確かめるため)。
      values.distance = c.v[spec.base]! * Math.round(d / 100);
      agg.push(pref.code, c.city, values);
      count(pref.code, point.name, c.v[spec.base]!);
      rows.push([c.code, c.city, Math.round(d), point.name, ...fields.map((f) => c.v[f]!)]);
    }
    run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'cityCode', 'distanceM', 'nearest', ...fields.map((f) => `${f}x10000`)], rows });
  }
  verifyNearest(run, spec.label, facilities, sample);
  agg.verify(run);
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(agg.national.PTN_2020!) - 126_146_099) <= 1);
  const byFacilityTotal = [...byFacility.values()].flatMap((m) => [...m.values()]).reduce((s, v) => s + v, 0);
  run.check('最寄り施設ごとの人口の和 = 全国', byFacilityTotal === agg.national[spec.base]);

  const main = spec.lines[0]!;
  const view = (s: Sums) => ({
    base: people(s[spec.base]!),
    far: people(s[`far${main}_${spec.base}`]!),
    farPct: pct(s[`far${main}_${spec.base}`]!, s[spec.base]!),
    meanKm: s[spec.base] === 0 ? null : Math.round(s.distance! / s[spec.base]!) / 10,
    ...Object.fromEntries(spec.lines.slice(1).map((line) => [`farPct_${line / 1000}km`, pct(s[`far${line}_${spec.base}`]!, s[spec.base]!)])),
    ...Object.fromEntries(spec.others.flatMap((f) => [[`${f}`, people(s[f]!)], [`far_${f}`, people(s[`far${main}_${f}`]!)], [`farPct_${f}`, pct(s[`far${main}_${f}`]!, s[f]!)]])),
  });
  const share = (s: Sums) => (s[spec.base] === 0 ? null : Number(((s[`far${main}_${spec.base}`]! / s[spec.base]!) * 100).toFixed(3)));
  const facilitiesIn = (pref: string) => facilities.filter((f) => f.pref === pref).length;
  const { rows: cities, unnamedPopulation } = municipalityRows(run, agg, spec.base);
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!), facilities: facilitiesIn(p.code) }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, spanningShare: c.spanningShare, cells: c.sums.cells, ...view(c.sums) }))));
  // 数の少ない施設 (空港) は、県ごとにどの施設がいちばん近い人が何割いるかも残す。
  if (facilities.length < 200)
    run.write('evidence/nearest.csv', csv(PREFS.flatMap((p) => [...byFacility.get(p.code)!].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, v]) => ({
      pref: p.code, prefName: p.name, facility: name, population: people(v), sharePct: pct(v, agg.byPref.get(p.code)![spec.base]!),
    })))));
  run.write('evidence/summary.json', {
    metricKey: spec.metricKey, formula: spec.formula, facilities: facilities.length, populatedCells: seen,
    national: view(agg.national),
    sensitivity: spec.lines.map((line) => ({
      metres: line,
      ...Object.fromEntries(fields.flatMap((f) => [[`far_${f}`, people(agg.national[`far${line}_${f}`]!)], [`farPct_${f}`, pct(agg.national[`far${line}_${f}`]!, agg.national[f]!)]])),
      top5: PREFS.map((p) => ({ name: p.name, v: agg.byPref.get(p.code)! })).map(({ name, v }) => ({ name, value: pct(v[`far${line}_${spec.base}`]!, v[spec.base]!)! })).sort((a, b) => b.value - a.value).slice(0, 5),
    })),
    unnamedCodePopulation: unnamedPopulation,
    ...(facilities.length < 200 ? { facilityNames: facilities.map((f) => f.name) } : {}),
  });
  writeMetricValues(run, spec.metricKey, spec.year, PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!)! })), { rows: cities, value: share });
  chartData(run, spec.chart, {
    year: spec.year, label: spec.label, subtitle: spec.subtitle, unit: '%', formula: spec.formula,
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)![`far${main}_${spec.base}`]!, agg.byPref.get(p.code)![spec.base]!)!])),
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
