/**
 * 距離の指標 8 本: 施設 (200床以上の病院・高校・定期便のある空港・新幹線の駅・特別支援学校・鉄道の駅) と
 * 県庁所在地の市役所から遠い場所に住む人口の割合と、いちばん近い大きな病院が県外にある人口の割合。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/distance-metrics.ts <hospital|high-school|airport|outside-hospital|shinkansen|special-needs|capital|station>
 * 500m 区画 (m500r6-24) の中心から最寄りの施設までの直線距離で分ける。施設は原典の時点のまま固定する。
 */
import { PREFECTURE_CAPITAL_CITIES, PREFECTURE_COUNT, to2DigitPrefCode } from '@stats47/area';

import { spanningAssigner } from './city-polygons';
import { PREFS, R2, aggregator, chartData, csv, ensure, nearestPointIndex, pct, people, prefecturePoints, railwayStations, readCells, startRun, verifyNearest, type Run, type Sums } from './common';
import { cityLocator } from './city-polygons';
import { MIN_CELLS, censusPopulation, municipalityRows, parentOf, writeMetricValues } from './municipalities';

interface Facility { x: number; y: number; name: string; pref: string }
interface Spec {
  slug: string;
  metricKey: string;
  year: string;
  label: string;
  subtitle: string;
  formula: string;
  chart: string;
  /** 割合の分母にする人口の列。年齢階級を足すときは + でつなぐ。 */
  base: string;
  /** 参考に数える人口の列。 */
  others: string[];
  /** 線 (m)。先頭が指標の線。 */
  lines: number[];
  /** 県境を越えず、同じ県の施設だけを相手にする。 */
  withinPref?: boolean;
  /** いちばん近い施設が別の県にある人だけを数える (線はその中でさらに距離を分ける)。 */
  outsidePref?: boolean;
  /** 市区町村ごとに、いちばん近い人が最も多い施設の名前を残す。 */
  cityNearest?: boolean;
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

/** 200床以上の病院 (P04-20)。 */
async function largeHospitals(run: Run): Promise<Facility[]> {
  const all = (await prefecturePoints(run, 'P04', '20')).filter((f) => Number(f.p.facilityType) === 1);
  const large = all.filter((f) => Number(f.p.beds) >= 200);
  run.check('病院の病床数がすべて正の数', all.every((f) => Number(f.p.beds) > 0), { hospitals: all.length, large: large.length });
  return large.map((f) => ({ x: f.x, y: f.y, name: String(f.p.facilityName), pref: f.pref }));
}

/** P29-23 の学校を分類コードで選ぶ (休校中は除く)。 */
async function schools(run: Run, codes: string[], label: string): Promise<Facility[]> {
  const list = (await prefecturePoints(run, 'P29', '23')).filter((f) => codes.includes(String(f.p.P29_003)) && String(f.p.P29_007) !== '2');
  run.check(`${label}が 47 県すべてにある`, new Set(list.map((f) => f.pref)).size === PREFECTURE_COUNT, { points: list.length });
  return list.map((f) => ({ x: f.x, y: f.y, name: String(f.p.P29_004), pref: f.pref }));
}

/** 5〜19歳 (小学部から高等部の年齢を含む 5 歳階級の和)。 */
const SCHOOL_AGE = (year: number) => ['PT02', 'PT03', 'PT04'].map((c) => `${c}_${year}`).join('+');

const SPECS: Record<string, Spec> = {
  'outside-hospital': {
    slug: 'geo-nearest-hospital-outside-prefecture',
    metricKey: 'nearest-large-hospital-outside-prefecture-share',
    year: '2020',
    label: '最寄りの大きな病院が県外にある人の割合',
    subtitle: '200床以上の病院は2020年・直線距離',
    formula: '500m区画の中心からいちばん近い200床以上の病院(P04-20)が別の都道府県にある区画の2020年人口 ÷ 県の2020年人口。',
    chart: 'outside-hospital-share',
    base: 'PTN_2020',
    others: ['PTN_2050', 'PTD_2025'],
    lines: [0, 5_000, 10_000],
    outsidePref: true,
    facilities: largeHospitals,
  },
  shinkansen: {
    slug: 'geo-shinkansen-distance-prefectures',
    metricKey: 'shinkansen-station-over-30km-population-share',
    year: '2020',
    label: '新幹線の駅から30km超に住む人の割合',
    subtitle: '駅は2025年度・人口は2020年・直線距離',
    formula: '500m区画の中心から最寄りの新幹線の駅(N02-25)が30km超の区画の2020年人口 ÷ 県の2020年人口。',
    chart: 'shinkansen-far-share',
    base: 'PTN_2020',
    others: ['PTN_2050', 'PTD_2025'],
    lines: [30_000, 10_000, 50_000, 100_000],
    cityNearest: true,
    async facilities(run) {
      const list = (await railwayStations(run)).filter((s) => s.provider === '1');
      const groups = new Map(list.map((s) => [s.group, s]));
      const { locate } = await cityLocator(run);
      const out = [...groups.values()].map((s) => ({ x: s.x, y: s.y, name: s.name, pref: to2DigitPrefCode(locate(s.x, s.y).code) }));
      run.check('新幹線の駅の数が 100 駅台で、駅名が重ならない', out.length > 100 && out.length < 200 && new Set(out.map((s) => s.name)).size === out.length, { stations: out.length });
      return out;
    },
  },
  'special-needs': {
    slug: 'geo-special-needs-school-distance-prefectures',
    metricKey: 'special-needs-school-over-10km-child-share',
    year: '2025',
    label: '特別支援学校から10km超に住む5〜19歳の割合',
    subtitle: '2025年の推計人口・学校は2023年度・直線距離',
    formula: '500m区画の中心から最寄りの特別支援学校(P29-23)が10km超の区画の5〜19歳推計人口(2025年) ÷ 県の5〜19歳推計人口(2025年)。',
    chart: 'special-needs-school-far-share',
    base: SCHOOL_AGE(2025),
    others: [SCHOOL_AGE(2050)],
    lines: [10_000, 5_000, 20_000],
    facilities: (run) => schools(run, ['16012'], '特別支援学校'),
  },
  capital: {
    slug: 'geo-prefectural-capital-distance',
    metricKey: 'prefectural-capital-over-50km-population-share',
    year: '2020',
    label: '県庁所在地まで50km超に住む人の割合',
    subtitle: '県庁所在地の市役所までの直線距離・2020年',
    formula: '500m区画の中心から同じ県の県庁所在地の市役所(P05-22、東京都は新宿区役所)が50km超の区画の2020年人口 ÷ 県の2020年人口。',
    chart: 'capital-far-share',
    base: 'PTN_2020',
    others: ['PTN_2050', 'PTD_2025'],
    lines: [50_000, 30_000, 100_000],
    withinPref: true,
    async facilities(run) {
      const halls = (await prefecturePoints(run, 'P05', '22')).filter((f) => String(f.p.P05_002) === '1');
      const out = PREFS.map((p) => {
        const city = PREFECTURE_CAPITAL_CITIES.find((c) => c.prefectureCode === p.areaCode)!.name;
        const name = city === '東京都区部' ? '新宿区役所' : `${city}役所`;
        const found = halls.filter((h) => h.pref === p.code && String(h.p.P05_003) === name);
        run.check(`${p.code}: ${name}が 1 か所に決まる`, found.length === 1, found.map((h) => h.p.P05_004));
        return { x: found[0]!.x, y: found[0]!.y, name, pref: p.code };
      });
      return out;
    },
  },
  station: {
    slug: 'geo-railway-station-distance-prefectures',
    metricKey: 'railway-station-over-5km-population-share',
    year: '2020',
    label: '鉄道の駅から5km超に住む人の割合',
    subtitle: '駅は2025年度・人口は2020年・直線距離',
    formula: '500m区画の中心から最寄りの鉄道の駅(N02-25)が5km超の区画の2020年人口 ÷ 県の2020年人口。',
    chart: 'station-far-share',
    base: 'PTN_2020',
    others: ['PTN_2050', 'PTD_2025'],
    lines: [5_000, 2_000, 10_000],
    async facilities(run) {
      const { locate } = await cityLocator(run);
      return (await railwayStations(run)).map((s) => ({ x: s.x, y: s.y, name: s.name, pref: to2DigitPrefCode(locate(s.x, s.y).code) }));
    },
  },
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
    facilities: largeHospitals,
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
    cityNearest: true,
    facilities: airports,
  },
};

async function main() {
  const kind = process.argv[2] ?? '';
  const spec = SPECS[kind];
  ensure(spec, `種類は ${Object.keys(SPECS).join(' / ')}`);
  const run = startRun(spec.slug);
  const facilities = await spec.facilities(run);
  const nearestAll = nearestPointIndex(facilities);
  const inPref = (pref: string) => facilities.filter((f) => f.pref === pref);
  const fields = [spec.base, ...spec.others];
  const checked = [...new Set([...fields, 'PTN_2020'])];
  const columns = [...new Set(checked.flatMap((f) => f.split('+')))];
  /** + でつないだ年齢階級を 1 つの列に足す。 */
  const combine = (cells: Awaited<ReturnType<typeof readCells>>) => {
    for (const c of cells) for (const f of checked) c.v[f] = f.split('+').reduce((s, k) => s + c.v[k]!, 0);
    return cells;
  };
  const agg = aggregator();
  const assign = await spanningAssigner(run);
  /** 県ごと・市区町村ごとの、最寄り施設の名前 → 分母の人口。 */
  const byFacility = new Map<string, Map<string, number>>();
  const count = (area: string, name: string, value: number) => {
    if (!byFacility.has(area)) byFacility.set(area, new Map());
    const m = byFacility.get(area)!;
    m.set(name, (m.get(name) ?? 0) + value);
  };
  /** 市区町村のページ (packages/ranking/src/scripts/build-city-access.ts) が使う、市区町村ごとの最寄り施設。政令指定都市は市全体にも足す。 */
  const byCity = new Map<string, Map<string, number>>();
  const sample: { x: number; y: number; d: number; pref: string }[] = [];
  let seen = 0;
  for (const pref of PREFS) {
    const cells = combine(await readCells(run, 'm500r6', pref.code, columns)).map((c) => ({ ...c, city: assign(c) }));
    const nearest = spec.withinPref ? nearestPointIndex(inPref(pref.code)) : nearestAll;
    // 別の原典 (1km メッシュ) との照合。
    const coarse = combine(await readCells(run, 'mesh1000r6', pref.code, columns));
    for (const field of checked) {
      const sum = (list: typeof cells) => list.reduce((s, c) => s + c.v[field]!, 0);
      run.check(`${pref.code} ${field}: 500m の和 = 1km の和`, Math.abs(sum(cells) - sum(coarse)) <= 10_000);
    }
    const rows: (number | string)[][] = [];
    for (const c of cells) {
      const { point, d } = nearest(c.x, c.y);
      if (seen % 2000 === 0) sample.push({ x: c.x, y: c.y, d, pref: pref.code });
      seen += 1;
      const values: Sums = { cells: 1 };
      for (const field of checked) values[field] = c.v[field]!;
      for (const field of fields)
        for (const line of spec.lines) values[`far${line}_${field}`] = d > line && (!spec.outsidePref || point.pref !== pref.code) ? c.v[field]! : 0;
      // 平均距離は 100m 単位の整数で足す (丸めの誤差なしで保存則を確かめるため)。
      values.distance = c.v[spec.base]! * Math.round(d / 100);
      agg.push(pref.code, c.city, values);
      count(pref.code, spec.outsidePref ? point.pref : point.name, c.v[spec.base]!);
      if (spec.cityNearest)
        for (const code of [c.city, parentOf(c.city)]) {
          if (code === null) continue;
          const names = byCity.get(code) ?? new Map<string, number>();
          byCity.set(code, names.set(point.name, (names.get(point.name) ?? 0) + c.v[spec.base]!));
        }
      rows.push([c.code, c.city, Math.round(d), spec.outsidePref ? point.pref : point.name, ...fields.map((f) => c.v[f]!)]);
    }
    run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'cityCode', 'distanceM', 'nearest', ...fields.map((f) => `${f}x10000`)], rows });
  }
  if (spec.withinPref) for (const p of PREFS) verifyNearest(run, `${spec.label} ${p.code}`, inPref(p.code), sample.filter((s) => s.pref === p.code));
  else verifyNearest(run, spec.label, facilities, sample);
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
  const { rows: cities, unnamedPopulation } = municipalityRows(run, agg, spec.base, MIN_CELLS, await censusPopulation(run));
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!), facilities: inPref(p.code).length }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, spanningShare: c.spanningShare, cells: c.sums.cells, ...view(c.sums) }))));
  // 数の少ない施設 (空港) と県外を数える指標は、県ごとにどの施設 (どの県) がいちばん近い人が何割いるかも残す。
  if (spec.outsidePref || (facilities.length < 200 && !spec.withinPref))
    run.write('evidence/nearest.csv', csv(PREFS.flatMap((p) => [...byFacility.get(p.code)!].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, v]) => ({
      pref: p.code, prefName: p.name, facility: name, population: people(v), sharePct: pct(v, agg.byPref.get(p.code)![spec.base]!),
    })))));
  if (spec.cityNearest)
    run.write('evidence/nearest-municipalities.csv', csv(cities.filter((c) => c.municipality && !c.excluded).map((c) => {
      const [name, v] = [...byCity.get(c.code)!].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]!;
      return { code: c.code, facility: name, sharePct: pct(v, c.sums[spec.base]!) };
    })));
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
