/**
 * 洪水浸水想定区域の内と外で、住宅地の地価 (L01-26) は違うか。
 *   node --import tsx packages/gis/src/geo-analysis/growth/land-price-flood.ts
 * 区域は平地にあり、平地は駅や市街地に近いので、全国の地点をそのまま比べると場所の便利さの差が混ざる。同じ市区町村の中と、同じ最寄り駅の中で比べる。
 */
import { FLOOD_ARCHIVES } from '../flood-inputs';
import { PREFS, aggregator, chartData, csv, pct, startRun, type Sums } from './common';
import { assignFloodDepth } from './flood-points';
import { byStation, median, ratioPct, residentialPoints, type LandPoint } from './land-price-points';
import { municipalityRows } from './municipalities';

/** 内と外の両方にこの数の地点がある組だけを比べる。 */
const MIN_EACH = 3;
/** 浸水深の区分 3 = 3.0m 以上 (A31b_201: 1 = 0.5m未満, 2 = 0.5〜3.0m)。 */
const DEEP = 3;
type Point = LandPoint & { depth: number };

function pairs(groups: Iterable<[string, Point[]]>, inside: (p: Point) => boolean, minimum: number) {
  return [...groups].flatMap(([key, list]) => {
    const [a, b] = [list.filter(inside), list.filter((p) => p.depth === 0)];
    if (a.length < minimum || b.length < minimum) return [];
    return [{ key, inside: a.length, outside: b.length, insideMedian: median(a.map((p) => p.price))!, outsideMedian: median(b.map((p) => p.price))! }];
  }).map((p) => ({ ...p, ratio: p.insideMedian / p.outsideMedian }));
}
const summarize = (list: { ratio: number }[]) => ({ groups: list.length, insideOutsidePct: ratioPct(median(list.map((p) => p.ratio))), insideCheaper: list.filter((p) => p.ratio < 1).length, insideCheaperPct: pct(list.filter((p) => p.ratio < 1).length, list.length) });

async function main() {
  const run = startRun('geo-land-price-flood-zone');
  const points: Point[] = (await residentialPoints(run)).map((p) => ({ ...p, depth: 0 }));
  const { features, perArchive } = await assignFloodDepth(run, points);
  run.check('承認済みの洪水 ZIP をすべて読んだ', perArchive.length === FLOOD_ARCHIVES.length, { archives: perArchive.length, features });
  run.artifact('points.json', points.map((p) => [p.id, p.price, p.depth, p.stationM]));
  const agg = aggregator();
  for (const p of points) agg.push(p.pref, p.city, { cells: 1, points: 1, in: p.depth > 0 ? 1 : 0, out: p.depth === 0 ? 1 : 0, deep: p.depth >= DEEP ? 1 : 0 });
  agg.verify(run);
  run.check('区域の中 + 区域の外 = 全地点', agg.national.in! + agg.national.out! === points.length);
  const cities = new Map<string, Point[]>();
  for (const p of points) cities.set(p.city, [...(cities.get(p.city) ?? []), p]);
  const stations = byStation(points) as Map<string, Point[]>;
  const inside = (p: Point) => p.depth > 0;
  const [cityPairs, stationPairs] = [pairs(cities, inside, MIN_EACH), pairs(stations, inside, 1)];
  run.check('同じ市区町村の中で比べられる組が 200 以上', cityPairs.length >= 200, { cities: cityPairs.length, stations: stationPairs.length });
  const view = (s: Sums) => ({ points: s.points, inZone: s.in, inZonePct: pct(s.in!, s.points!), deep3m: s.deep, deep3mPct: pct(s.deep!, s.points!) });
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => {
    const own = cityPairs.filter((c) => c.key.startsWith(p.code));
    return { pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!), comparedCities: own.length, insideCheaperCities: own.filter((c) => c.ratio < 1).length };
  })));
  const { rows } = municipalityRows(run, agg, 'cells', 0);
  run.write('evidence/municipalities.csv', csv(rows.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: '', ...view(c.sums) }))));
  const nameOf = new Map(rows.map((r) => [r.code, r.name]));
  run.write('evidence/city-pairs.csv', csv(cityPairs.map(({ key, ratio, ...c }) => ({ code: key, name: nameOf.get(key), ...c, insideOutsidePct: ratioPct(ratio) }))));
  const all = (test: (p: Point) => boolean) => median(points.filter(test).map((p) => p.price));
  const distance = (test: (p: Point) => boolean) => median(points.filter((p) => test(p) && p.stationM !== null).map((p) => p.stationM!));
  run.write('evidence/summary.json', {
    national: { ...view(agg.national), insideMedian: all(inside), outsideMedian: all((p) => p.depth === 0), insideStationM: distance(inside), outsideStationM: distance((p) => p.depth === 0) },
    sameCity: summarize(cityPairs), sameStation: summarize(stationPairs), sameCityDeep: summarize(pairs(cities, (p) => p.depth >= DEEP, MIN_EACH)),
    sensitivity: [2, 5].map((minimum) => ({ minimum, ...summarize(pairs(cities, inside, minimum)) })),
  });
  chartData(run, 'flood-zone-land-point-share', {
    year: '2026', label: '洪水浸水想定区域にある住宅地の地点の割合', subtitle: '地価公示の住宅地・想定最大規模', unit: '%', scheme: 'Blues', formula: '地価公示(L01-26)の住宅地の標準地のうち、位置がA31b-25(想定最大規模)の区域に入る地点の割合。',
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.in!, agg.byPref.get(p.code)!.points!)!])),
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
