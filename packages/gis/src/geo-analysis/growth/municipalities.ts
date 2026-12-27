/**
 * メッシュの集計を、いまの市区町村 (政令指定都市は市全体と行政区の両方) の行にまとめる。
 * 2 つ以上の市区町村にまたがる区画は按分しない。先に city-polygons.ts の spanningAssigner で中心がある市区町村に付けるか、
 * 付けないときは行の外に置いて割合だけ記録する (district-change と同じ扱い)。
 */
import { PREFECTURE_COUNT, buildMunicipalityEntityPolicy, fetchCities, isPrefectureAreaCode, listPublishableMunicipalities, to2DigitPrefCode } from '@stats47/area';

import { statsR2Key } from '@stats47/r2-storage/keys';

import { R2, add, ensure, people, type Run, type Sums, type aggregator } from './common';

const CITIES = new Map(fetchCities().map((c) => [c.cityCode, c]));
const MUNICIPALITIES = new Set(listPublishableMunicipalities(buildMunicipalityEntityPolicy()).map((c) => c.code));
/** 原典は 2023 年時点の区割りなので、浜松市の旧 7 区は市全体にだけ足す。 */
const FORMER_WARD = new Set(['22131', '22132', '22133', '22134', '22135', '22136', '22137']);
export const isFormerHamamatsuWard = (code: string) => FORMER_WARD.has(code);
/** 行政区なら市全体のコード、そうでなければ null。 */
export const parentOf = (code: string) => {
  if (FORMER_WARD.has(code)) return '22130';
  const parent = CITIES.get(code)?.prefCode;
  return parent && !isPrefectureAreaCode(parent) ? parent : null;
};

export const MIN_CELLS = 20;
export const MAX_SPANNING_SHARE = 0.2;
/** 区画から足した2020年人口と国勢調査の人口の差がこれ以上なら、区画の付け方が粗いとみて順位に使わない。 */
export const MAX_CENSUS_GAP = 0.1;

/** 市区町村ごとの令和2年国勢調査の総人口 (サイトの総人口ランキングと同じ値)。 */
export async function censusPopulation(run: Run): Promise<Map<string, number>> {
  const body = JSON.parse((await run.fetchInput(`${R2}/${statsR2Key('total-population', 'city')}`)).toString('utf8')) as { rows: { areaCode: string; yearCode: string; value: number | null }[] };
  const out = new Map(body.rows.filter((r) => r.yearCode === '2020' && r.value !== null).map((r) => [r.areaCode, r.value!]));
  run.check('国勢調査の人口が市区町村の分そろう', [...MUNICIPALITIES].every((c) => out.has(c)), { missing: [...MUNICIPALITIES].filter((c) => !out.has(c)) });
  return out;
}

export interface MunicipalityRow {
  code: string;
  name: string;
  pref: string;
  /** 上に市全体 (政令指定都市・特別区部) の行がある区なら true。合計で二重に数えないための印。 */
  ward: boolean;
  /** 順位に並べる自治体 (市町村と東京 23 区) なら true。政令指定都市の行政区と特別区部は並べない。 */
  municipality: boolean;
  sums: Sums;
  spanningShare: number;
  /** 順位に使わない理由。空なら順位に使う。 */
  excluded: string;
}

export function municipalityRows(run: Run, agg: ReturnType<typeof aggregator>, base: string, minCells = MIN_CELLS, census?: ReadonlyMap<string, number>): { rows: MunicipalityRow[]; unnamedPopulation: number } {
  const own = new Map<string, Sums>();
  const touching = new Map<string, number>();
  let unnamed = 0;
  const put = (code: string, sums: Sums) => {
    if (!own.has(code)) own.set(code, {});
    add(own.get(code)!, sums);
  };
  for (const [key, { sums }] of agg.byCity) {
    const codes = key.split(':')[1]!.split('_');
    const targets = new Set(codes.flatMap((c) => [CITIES.has(c) ? c : null, parentOf(c)]).filter((c): c is string => c !== null));
    if (targets.size === 0) unnamed += sums[base]!;
    for (const target of targets) {
      if (codes.every((c) => c === target || parentOf(c) === target)) put(target, sums);
      else touching.set(target, (touching.get(target) ?? 0) + sums[base]!);
    }
  }
  const rows = [...own].map(([code, sums]) => {
    const spanning = touching.get(code) ?? 0;
    const total = sums[base]! + spanning;
    const spanningShare = total === 0 ? 0 : spanning / total;
    const excluded = [
      sums[base] === 0 ? '人口が0' : '',
      (sums.cells ?? 0) < minCells ? `区画が${minCells}未満` : '',
      spanningShare >= MAX_SPANNING_SHARE ? 'またがる区画の人口が2割以上' : '',
      census && Math.abs(people(sums.PTN_2020!) - (census.get(code) ?? 0)) >= MAX_CENSUS_GAP * (census.get(code) ?? 0) ? '区画から足した人口が国勢調査と1割以上ずれる' : '',
    ].filter(Boolean).join('・');
    const city = CITIES.get(code)!;
    return { code, name: city.cityName, pref: to2DigitPrefCode(code), ward: parentOf(code) !== null, municipality: MUNICIPALITIES.has(code), sums, spanningShare: Math.round(spanningShare * 1000) / 1000, excluded };
  }).sort((a, b) => a.code.localeCompare(b.code));
  ensure(rows.length > 1500, '市区町村の行が少なすぎる');
  // 市区町村 (行政区を除く) の和 + またがる区画 + 名称の無いコード = 全国。
  const single = rows.filter((r) => !r.ward).reduce((s, r) => s + r.sums[base]!, 0);
  const spanningOnly = [...agg.byCity].filter(([key]) => {
    const codes = key.split(':')[1]!.split('_');
    const cities = new Set(codes.map((c) => parentOf(c) ?? c));
    return cities.size > 1;
  }).reduce((s, [, v]) => s + v.sums[base]!, 0);
  run.check('市区町村 + またがる区画 + 名称の無い合算コード = 全国', single + spanningOnly + unnamed === agg.national[base], {
    municipalities: people(single), spanning: people(spanningOnly), unnamed: people(unnamed),
  });
  return { rows, unnamedPopulation: people(unnamed) };
}

/** 指標の値 (県・市区町村) を 1 つのファイルに残す。R2 用の values.json / cities.json はここから作る。 */
export function writeMetricValues(
  run: Run,
  metricKey: string,
  year: string,
  prefectures: { areaCode: string; value: number }[],
  cities: { rows: MunicipalityRow[]; value: (sums: Sums) => number | null },
  /** 割合 (0〜100%) でない指標は単位を書く。 */
  unit = '%'
) {
  const inRange = (v: number | null) => v !== null && Number.isFinite(v) && v >= 0 && (unit !== '%' || v <= 100);
  const values = cities.rows.filter((r) => r.municipality).map((r) => ({ areaCode: r.code, value: cities.value(r.sums), excluded: r.excluded }));
  run.check(`${metricKey}: 47 県と市区町村の値が 0 以上 (割合は 100% まで) に入る`, prefectures.length === PREFECTURE_COUNT && [...prefectures, ...values.filter((v) => !v.excluded)].every((v) => inRange(v.value)));
  run.write('evidence/metric-values.json', {
    metricKey, year, ...(unit === '%' ? {} : { unit }),
    prefectures,
    cities: values.filter((v) => !v.excluded).map(({ areaCode, value }) => ({ areaCode, value })),
    excludedCities: values.filter((v) => v.excluded).map(({ areaCode, excluded }) => ({ areaCode, reason: excluded })),
  });
}
