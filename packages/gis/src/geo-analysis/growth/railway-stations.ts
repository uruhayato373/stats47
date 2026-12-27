/**
 * 鉄道の駅の数 (同じ駅の路線・会社の違いをまとめて 1 駅) を県と市区町村で数える。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/railway-stations.ts
 * 既存の指標 railway-station-count は路線ごとの行を数えるので、乗換駅は路線の数だけ重なる。ここではグループコードで 1 駅にする。
 */
import { fetchCities, to2DigitPrefCode } from '@stats47/area';

import { cityLocator } from './city-polygons';
import { PREFS, aggregator, chartData, csv, ensure, railwayStations, startRun, type Sums } from './common';
import { municipalityRows, writeMetricValues } from './municipalities';

const METRIC = 'railway-station-group-count';

async function main() {
  const run = startRun('geo-municipalities-without-railway-station');
  const stations = await railwayStations(run);
  const { polygons, locate } = await cityLocator(run);
  const groups = new Map<string, typeof stations>();
  for (const s of stations) groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  const agg = aggregator();
  // 駅の無い市区町村も 0 駅の行を持つ。
  for (const code of new Set(polygons.map((p) => p.code))) agg.push(to2DigitPrefCode(code), code, { cells: 1, stations: 0, platforms: 0, shinkansen: 0 });
  let outside = 0;
  const rows = [...groups].map(([group, list]) => {
    // グループコードは、グループの重心にいちばん近い駅の駅コード。
    const representative = list.find((s) => s.code === group) ?? list[0]!;
    const { code, inside } = locate(representative.x, representative.y);
    if (!inside) outside += 1;
    agg.push(to2DigitPrefCode(code), code, { cells: 0, stations: 1, platforms: list.length, shinkansen: list.some((s) => s.provider === '1') ? 1 : 0 });
    return [group, representative.name, code, list.length, inside ? 1 : 0];
  });
  run.artifact('stations.json', { columns: ['groupCode', 'name', 'cityCode', 'rows', 'insideBoundary'], rows });
  agg.verify(run);
  run.check('まとめた駅の数 = グループコードの種類', agg.national.stations === groups.size, { stations: groups.size });
  run.check('駅の行の合計 = 原典の行数', agg.national.platforms === stations.length);
  run.check('境界の外 (海岸・埋立地) の駅が全体の 0.5% 未満', outside / groups.size < 0.005, { outside });
  const known = new Set(polygons.map((p) => p.code));
  const missing = fetchCities().filter((c) => !known.has(c.cityCode)).map((c) => c.cityCode);
  const { rows: all } = municipalityRows(run, agg, 'cells', 0);
  ensure(all.filter((c) => c.municipality).length > 1700, `市区町村が足りない ${missing.length}`);
  const cities = all.map((c) => ({ ...c, excluded: '' }));
  const single = cities.filter((c) => !c.ward).reduce((s, c) => s + c.sums.stations!, 0);
  run.check('市区町村の駅の和 (行政区は市に含める) = 全国', single === agg.national.stations, { single });
  const view = (s: Sums) => ({ stations: s.stations, lineStations: s.platforms, shinkansen: s.shinkansen });
  const none = cities.filter((c) => c.municipality && c.sums.stations === 0);
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => {
    const own = cities.filter((c) => c.municipality && c.pref === p.code);
    const zero = own.filter((c) => c.sums.stations === 0).length;
    return { pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!), municipalities: own.length, withoutStation: zero, withoutStationPct: Math.round((zero / own.length) * 1000) / 10 };
  })));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, ...view(c.sums) }))));
  run.write('evidence/summary.json', { metricKey: METRIC, national: { ...view(agg.national), municipalities: cities.filter((c) => c.municipality).length, withoutStation: none.length } });
  const formula = '国土数値情報の鉄道 (N02-25) の駅を、同じ駅とみなすグループコードでまとめ、駅の位置が入る市区町村で数えた値。';
  writeMetricValues(run, METRIC, '2025', PREFS.map((p) => ({ areaCode: p.areaCode, value: agg.byPref.get(p.code)!.stations! })), { rows: cities, value: (s) => s.stations! }, '駅');
  chartData(run, 'railway-station-groups', { year: '2025', label: '鉄道の駅の数', subtitle: '乗換駅は1駅にまとめる・2025年度', unit: '駅', scheme: 'Blues', formula, values: new Map(PREFS.map((p) => [p.code, agg.byPref.get(p.code)!.stations!])) });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
