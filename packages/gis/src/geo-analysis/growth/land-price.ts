/**
 * 住宅地の地価公示 (L01-26) を、駅からの距離・上がった地点の割合・1991年との比・市区町村の中の差で集計する。
 *   node --import tsx packages/gis/src/geo-analysis/growth/land-price.ts
 * 標準地は地価を見るために選ばれた地点で、土地全体から偏りなく選んだ標本ではない。地点の数がそのまま土地の広さや人の数にはならない。
 * 出力は 2 つの記事 (駅からの距離・上がった地点) と、1991年との比の指標の 3 か所に分ける。
 */
import { PREFS, aggregator, chartData, csv, pct, startRun, type Run, type Sums } from './common';
import { PRICE_YEAR, byStation, median, ratioPct, residentialPoints, type LandPoint } from './land-price-points';
import { municipalityRows, parentOf, writeMetricValues } from './municipalities';

const PEAK = 1991;
/** 駅からの距離の帯 (m)。 */
const BANDS = [0, 500, 1_000, 2_000, 3_000, 5_000, 10_000, Infinity];
const NEAR = 1_000;
const FAR = 2_000;
/** 市区町村の順位に使う最少の地点数。 */
const MIN_POINTS = 5;

const rises = (p: LandPoint) => p.price > p.priceIn(PRICE_YEAR - 1);
const continuing = (p: LandPoint) => p.priceIn(PRICE_YEAR - 1) > 0;
const sincePeak = (p: LandPoint) => p.priceIn(PEAK) > 0;

/** 同じ駅を最寄りとする地点どうしで、近い側 (1km 未満) と遠い側 (2km 以上) の中央値を比べる。 */
function stationPairs(points: readonly LandPoint[]) {
  return [...byStation(points)].flatMap(([key, list]) => {
    const near = median(list.filter((p) => p.stationM! < NEAR).map((p) => p.price));
    const far = median(list.filter((p) => p.stationM! >= FAR).map((p) => p.price));
    return near === null || far === null ? [] : [{ pref: key.slice(0, 2), station: list[0]!.station, near, far, ratio: far / near, points: list.length }];
  });
}

function counts(p: LandPoint): Sums {
  const [c, s] = [continuing(p) ? 1 : 0, sincePeak(p) ? 1 : 0];
  return { cells: 1, points: 1, continuing: c, rising: c && rises(p) ? 1 : 0, falling: c && p.price < p.priceIn(PRICE_YEAR - 1) ? 1 : 0, peak: s, abovePeak: s && p.price > p.priceIn(PEAK) ? 1 : 0 };
}

async function stationArticle(points: LandPoint[], run: Run) {
  const pairs = stationPairs(points);
  run.check('同じ駅で近い側と遠い側を比べられる駅が 1,000 以上', pairs.length >= 1_000, { pairs: pairs.length });
  const bands = BANDS.slice(0, -1).map((from, i) => {
    const list = points.filter((p) => p.stationM !== null && p.stationM >= from && p.stationM < BANDS[i + 1]!);
    const kept = list.filter(continuing);
    return { fromM: from, toM: BANDS[i + 1] === Infinity ? '' : BANDS[i + 1], points: list.length, medianPrice: median(list.map((p) => p.price)), continuing: kept.length, risingPct: pct(kept.filter(rises).length, kept.length) };
  });
  const unknown = points.filter((p) => p.stationM === null).length;
  run.check('距離の帯の和 + 距離の記載なし = 全地点', bands.reduce((s, b) => s + b.points, 0) + unknown === points.length, { unknown });
  run.write('evidence/bands.csv', csv(bands));
  run.write('evidence/station-pairs.csv', csv(pairs.map((p) => ({ ...p, ratio: ratioPct(p.ratio) }))));
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => {
    const own = points.filter((q) => q.pref === p.code);
    const pair = pairs.filter((q) => q.pref === p.code);
    return { pref: p.code, prefName: p.name, points: own.length, nearMedian: median(own.filter((q) => q.stationM !== null && q.stationM < NEAR).map((q) => q.price)), pairs: pair.length, farNearPct: ratioPct(median(pair.map((q) => q.ratio))), farCheaper: pair.filter((q) => q.ratio < 1).length };
  })));
  run.write('evidence/municipalities.csv', csv([...new Set(points.map((p) => p.city))].sort().map((code) => ({ code, municipality: 0, excluded: '', points: points.filter((p) => p.city === code).length }))));
  run.write('evidence/summary.json', {
    national: { points: points.length, unknownDistance: unknown, medianPrice: median(points.map((p) => p.price)), pairs: pairs.length, farNearPct: ratioPct(median(pairs.map((p) => p.ratio))), farCheaper: pairs.filter((p) => p.ratio < 1).length, farCheaperPct: pct(pairs.filter((p) => p.ratio < 1).length, pairs.length) },
    note: '最寄り駅の名前には、駅でなくバス停の名前が入っている地点がある (原典の属性の説明)。距離は道路に沿った距離。',
    // 線の置き方で結論が変わらないかを見る。
    sensitivity: [[500, 1_500], [NEAR, FAR], [1_000, 3_000]].map(([near, far]) => {
      const list = [...byStation(points).values()].flatMap((g) => {
        const [a, b] = [median(g.filter((p) => p.stationM! < near!).map((p) => p.price)), median(g.filter((p) => p.stationM! >= far!).map((p) => p.price))];
        return a === null || b === null ? [] : [b / a];
      });
      return { nearM: near, farM: far, stations: list.length, farNearPct: ratioPct(median(list)), farCheaperPct: pct(list.filter((r) => r < 1).length, list.length) };
    }),
  });
  run.finish();
}

async function risingArticle(points: LandPoint[], run: Run) {
  const agg = aggregator();
  for (const p of points) agg.push(p.pref, p.city, counts(p));
  agg.verify(run);
  run.check('上がった + 下がった + 横ばい = 前年と比べられる地点', points.filter(continuing).length === agg.national.continuing && agg.national.rising! + agg.national.falling! <= agg.national.continuing!);
  const prices = new Map<string, number[]>();
  for (const p of points) for (const code of [p.city, parentOf(p.city)]) if (code) prices.set(code, [...(prices.get(code) ?? []), p.price]);
  const { rows } = municipalityRows(run, agg, 'cells', 0);
  const cities = rows.map((c) => ({ ...c, excluded: c.sums.continuing! < MIN_POINTS ? `前年と比べられる住宅地が${MIN_POINTS}地点未満` : '' }));
  const share = (s: Sums) => (s.continuing === 0 ? null : Number(((s.rising! / s.continuing!) * 100).toFixed(3)));
  const view = (s: Sums) => ({ points: s.points, continuing: s.continuing, rising: s.rising, risingPct: pct(s.rising!, s.continuing!), falling: s.falling, fallingPct: pct(s.falling!, s.continuing!) });
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }))));
  run.write('evidence/municipalities.csv', csv(cities.map((c) => {
    const list = prices.get(c.code)!;
    return { code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, ...view(c.sums), highest: Math.max(...list), lowest: Math.min(...list), spread: Math.round((Math.max(...list) / Math.min(...list)) * 10) / 10 };
  })));
  run.write('evidence/summary.json', { metricKey: 'rising-residential-land-point-share', national: view(agg.national) });
  writeMetricValues(run, 'rising-residential-land-point-share', String(PRICE_YEAR), PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!)! })), { rows: cities, value: share });
  chartData(run, 'rising-residential-land-share', {
    year: String(PRICE_YEAR), label: '前年より地価が上がった住宅地の割合', subtitle: '地価公示・2026年1月1日と前年の比較', unit: '%', formula: '地価公示(L01-26)の住宅地のうち、2026年の価格が2025年より高い地点の数 ÷ 両方の年に価格がある地点の数。',
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)!.rising!, agg.byPref.get(p.code)!.continuing!)!])),
  });
  run.finish();
}

async function peakArticle(points: LandPoint[], run: Run) {
  const kept = points.filter(sincePeak);
  const index = (list: LandPoint[], year = PRICE_YEAR) => ratioPct(median(list.map((p) => p.priceIn(year) / p.priceIn(PEAK))));
  const of = (code: string) => kept.filter((p) => p.pref === code);
  run.check('47 県のすべてに 1991 年から続く地点が 10 以上ある', PREFS.every((p) => of(p.code).length >= 10), { points: kept.length });
  // 1991 年から毎年価格がある地点だけで、途中の年の値を見る。
  const years = Array.from({ length: PRICE_YEAR - PEAK + 1 }, (_, i) => PEAK + i);
  const everyYear = kept.filter((p) => years.every((y) => p.priceIn(y) > 0));
  const above = (list: LandPoint[]) => list.filter((p) => p.price > p.priceIn(PEAK)).length;
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, points: of(p.code).length, index: index(of(p.code)), above: above(of(p.code)), abovePct: pct(above(of(p.code)), of(p.code).length) }))));
  run.write('evidence/municipalities.csv', csv([...new Set(kept.map((p) => p.city))].sort().map((code) => ({ code, municipality: 0, excluded: '', points: kept.filter((p) => p.city === code).length, above: above(kept.filter((p) => p.city === code)) }))));
  run.write('evidence/series.csv', csv(years.map((year) => ({ year, points: everyYear.length, index: index(everyYear, year) }))));
  run.write('evidence/summary.json', { metricKey: 'residential-land-price-index-since-1991', national: { points: kept.length, index: index(kept), above: above(kept), abovePct: pct(above(kept), kept.length), everyYearPoints: everyYear.length }, note: '1991年から続く地点は、1991年に市街地だった所に偏る。' });
  const series = 'residential-land-price-since-1991-timeseries';
  run.write(`${series}.json`, { title: '1991年を100とした住宅地の地価の推移', unit: '指数', source: '地価公示', series: [{ label: `毎年価格がある${everyYear.length.toLocaleString('ja-JP')}地点の中央値`, data: years.map((year) => ({ year: String(year), value: index(everyYear, year)! })) }] });
  run.write(`${series}.source.json`, {
    kind: 'derived', surveyScope: 'not-applicable', surveyScopeReason: '地価公示の地点ごとの価格から計算した独自の派生値で、統計調査の集計表ではない。',
    source: `script:packages/gis/src/geo-analysis/growth/land-price.ts (${run.slug})`, inputs: 'data/evidence/inputs.json', derived: '1991年から2026年まで毎年価格がある住宅地の地点ごとに、その年の価格 ÷ 1991年の価格 × 100 を求めた中央値。',
  });
  const value = (code: string) => index(of(code))!;
  run.write('evidence/metric-values.json', { metricKey: 'residential-land-price-index-since-1991', year: String(PRICE_YEAR), unit: '指数', prefectures: PREFS.map((p) => ({ areaCode: p.areaCode, value: value(p.code) })), cities: [] });
  chartData(run, 'residential-land-price-since-1991', {
    year: String(PRICE_YEAR), label: '1991年を100とした2026年の住宅地の地価', subtitle: '地価公示・両方の年に価格がある地点の中央値', unit: '指数', formula: '地価公示(L01-26)の住宅地のうち1991年と2026年の両方に価格がある地点ごとに、2026年の価格 ÷ 1991年の価格 × 100 を求めた中央値。',
    values: new Map(PREFS.map((p) => [p.code, value(p.code)])),
  });
  run.finish();
}

async function main() {
  for (const [slug, article] of [['geo-land-price-station-distance', stationArticle], ['geo-rising-residential-land', risingArticle], ['geo-land-price-since-1991', peakArticle]] as const) {
    const run = startRun(slug);
    await article(await residentialPoints(run), run);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
