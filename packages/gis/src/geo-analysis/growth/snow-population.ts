/**
 * 問4: 豪雪地帯の人口はどう減るか。
 *   node --import tsx packages/gis/src/geo-analysis/growth/snow-population.ts
 * 公開中の geo:population-snow-designation (2020 年人口・250m) の指定区域の原典 (A22-16、同じ固定版) を使い、
 * 新しい部分である 2050 年だけを 1km 区画 (mesh1000r6-24) の中心包含で足す。
 */
import { execFileSync } from 'node:child_process';

import source from '../../../../../data/themes/sources/snow-designation.json';
import { PREFS, R2, aggregator, chartData, csv, ensure, pct, people, readCells, startRun } from './common';

type Ring = number[][];
type Polygon = { rings: Ring[]; box: [number, number, number, number] };

function inRing(x: number, y: number, ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i]!;
    const [bx, by] = ring[j]!;
    if (ay! > y !== by! > y && x < ((bx! - ax!) * (y - ay!)) / (by! - ay!) + ax!) inside = !inside;
  }
  return inside;
}
const contains = (polygons: Polygon[], x: number, y: number) =>
  polygons.some(({ rings, box }) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && rings.reduce((inside, ring) => inside !== inRing(x, y, ring), false));

async function main() {
  const run = startRun('geo-snow-area-population-2050');
  const snow = new Map<string, { regular: Polygon[]; special: Polygon[] }>();
  for (const pin of source.snowSources.filter((s) => s.filename.endsWith('.zip'))) {
    const pref = pin.filename.slice(7, 9);
    await run.fetchInput(pin.url, pin);
    const geo = JSON.parse(execFileSync('unzip', ['-p', run.cachePath(pin.url), `A22-16_${pref}.geojson`], { maxBuffer: 1 << 30 }).toString('utf8')) as {
      features: { properties: { A22_009: string | number }; geometry: { type: string; coordinates: unknown } }[];
    };
    const classes = { regular: [] as Polygon[], special: [] as Polygon[] };
    for (const f of geo.features) {
      const kind = Number(f.properties.A22_009);
      ensure(kind === 1 || kind === 2, `A22 ${pref}: 区分 ${kind}`);
      const parts = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as Ring[][];
      for (const rings of parts) {
        const xs = rings[0]!.map((p) => p[0]!);
        const ys = rings[0]!.map((p) => p[1]!);
        classes[kind === 2 ? 'special' : 'regular'].push({ rings, box: [xs.reduce((a, b) => Math.min(a, b)), ys.reduce((a, b) => Math.min(a, b)), xs.reduce((a, b) => Math.max(a, b)), ys.reduce((a, b) => Math.max(a, b))] });
      }
    }
    snow.set(pref, classes);
  }
  run.check('指定のある県 = 公開中の分析と同じ 24 県', [...snow.keys()].sort().join() === [...source.designatedPrefectures].sort().join());

  const agg = aggregator();
  const FIELDS = ['PTN_2020', 'PTN_2050', 'PTC_2025', 'PTC_2050', 'PTN_2025'] as const;
  for (const pref of PREFS) {
    const cells = await readCells(run, 'mesh1000r6', pref.code, FIELDS);
    const areas = snow.get(pref.code);
    const rows: (number | string)[][] = [];
    for (const c of cells) {
      const group = !areas ? 'outside' : contains(areas.special, c.x, c.y) ? 'special' : contains(areas.regular, c.x, c.y) ? 'regular' : 'outside';
      const values: Record<string, number> = {};
      for (const g of ['special', 'regular', 'outside', 'all'])
        for (const f of FIELDS) values[`${g}_${f}`] = g === group || g === 'all' ? c.v[f]! : 0;
      agg.push(pref.code, c.city, values);
      rows.push([Number(c.code), c.city, group, ...FIELDS.map((f) => c.v[f]!)]);
    }
    run.artifact(`pref/${pref.code}.json`, { columns: ['meshCode', 'municipalityCode', 'class', ...FIELDS.map((f) => `${f}x10000`)], rows });
  }
  agg.verify(run);
  for (const f of FIELDS)
    run.check(`${f}: 特別豪雪+豪雪+区域外 = 全人口`, agg.national[`special_${f}`]! + agg.national[`regular_${f}`]! + agg.national[`outside_${f}`]! === agg.national[`all_${f}`]);
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(agg.national.all_PTN_2020!) - 126_146_099) <= 1);

  const designated = (s: Record<string, number>, f: string) => s[`special_${f}`]! + s[`regular_${f}`]!;
  const change = (from: number, to: number) => (from === 0 ? null : pct(to - from, from));
  const view = (s: Record<string, number>) => ({
    designated2020: people(designated(s, 'PTN_2020')),
    designated2050: people(designated(s, 'PTN_2050')),
    designatedChangePct: change(designated(s, 'PTN_2020'), designated(s, 'PTN_2050')),
    special2020: people(s.special_PTN_2020!),
    special2050: people(s.special_PTN_2050!),
    specialChangePct: change(s.special_PTN_2020!, s.special_PTN_2050!),
    regularOnlyChangePct: change(s.regular_PTN_2020!, s.regular_PTN_2050!),
    outside2020: people(s.outside_PTN_2020!),
    outside2050: people(s.outside_PTN_2050!),
    outsideChangePct: change(s.outside_PTN_2020!, s.outside_PTN_2050!),
    designatedSharePct2020: pct(designated(s, 'PTN_2020'), s.all_PTN_2020!),
    designatedSharePct2050: pct(designated(s, 'PTN_2050'), s.all_PTN_2050!),
    designated65PlusPct2050: pct(designated(s, 'PTC_2050'), designated(s, 'PTN_2050')),
    outside65PlusPct2050: pct(s.outside_PTC_2050!, s.outside_PTN_2050!),
  });

  // 公開中の分析 (250m) の 2020 年の割合と照合する。区画の大きさが違うので差は出る。
  const published = JSON.parse((await run.fetchInput(`${R2}/app/geo/population-snow-designation/item.json`)).toString('utf8')) as {
    rows: { areaCode: string; values: Record<string, number> }[];
  };
  const comparison = PREFS.filter((p) => snow.has(p.code)).map((p) => {
    const reference = published.rows.find((r) => r.areaCode === p.areaCode)!.values.designatedCenterPopulationShare!;
    const own = view(agg.byPref.get(p.code)!).designatedSharePct2020!;
    return { pref: p.code, prefName: p.name, share250mPublished: Math.round(reference * 10) / 10, share1km: own, diffPoint: Math.round((own - reference) * 10) / 10 };
  });
  const maxDiff = Math.max(...comparison.map((c) => Math.abs(c.diffPoint)));
  run.check('公開中の 250m の割合との差が全県 3 ポイント以内', maxDiff <= 3, { maxDiff, worst: comparison.filter((c) => Math.abs(c.diffPoint) > 1) });

  const prefRows = PREFS.map((p) => ({ pref: p.code, prefName: p.name, hasDesignation: snow.has(p.code), ...view(agg.byPref.get(p.code)!) }));
  const cityRows = agg.cities().filter((c) => designated(c.sums, 'PTN_2020') > 0).map(({ pref, prefName, code, name, spanning, sums }) => ({
    pref, prefName, code, name,
    referenceOnly: spanning || code === '07999' || people(designated(sums, 'PTN_2020')) < 1000,
    ...view(sums),
  }));
  run.write('evidence/prefectures.csv', csv(prefRows));
  run.write('evidence/municipalities.csv', csv(cityRows));
  run.write('evidence/comparison-250m.csv', csv(comparison));
  run.write('evidence/summary.json', { national: view(agg.national), maxDiffFrom250mPoint: maxDiff });
  chartData(run, 'snow-area-population-change-2050', {
    year: '2050',
      label: '豪雪地帯に指定された区域の人口の増減率(2020→2050年)',
    subtitle: '1km区画の中心が指定区域にある人口',
    unit: '%',
    formula: '中心がA22-16の豪雪・特別豪雪地帯にある1km区画の2050年推計人口 ÷ 2020年人口 - 1。指定のある24県。',
    values: new Map(PREFS.filter((p) => snow.has(p.code)).map((p) => [p.code, view(agg.byPref.get(p.code)!).designatedChangePct!])),
    map: false,
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
