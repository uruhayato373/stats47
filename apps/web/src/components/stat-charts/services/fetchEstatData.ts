import { cache } from 'react';

import { NATIONAL_AREA_CODE, isNationalAreaCode } from '@stats47/area/area-code';
import { buildRecipe, METRICS_REGISTRY } from '@stats47/data-configs';
import { logger } from '@stats47/logger';
import { readJapanSeries, readStatsValues } from '@stats47/stats-r2/readers';

import type { StatsSchema } from '@stats47/types';

/** 旧page_componentsをR2 metricへ解決するためだけに読む互換パラメータ。 */
export type LegacyStatParams = {
  readonly statsDataId: string;
  readonly [key: string]: string | number | undefined;
};

const RECIPE_KEYS = [
  'statsDataId',
  'cdTab',
  'cdCat01',
  'cdCat02',
  'cdCat03',
  'cdCat04',
  'cdCat05',
] as const;
const UNSUPPORTED_FILTER_RE =
  /^(?:lv|cdCat(?:0[6-9]|1[0-5])|cdCat\d+(?:From|To)|cdTab(?:From|To)|cdArea(?:From|To))$/;

function recipeKey(params: LegacyStatParams): string {
  return RECIPE_KEYS.filter((key) => params[key] !== undefined)
    .map((key) => `${key}=${String(params[key])}`)
    .join('&');
}

/**
 * 出典を差し替えた指標の旧パラメータ。旧 page_components はこの番号で図を指定したままなので、
 * 差し替え後の指標へ引き継ぐ (2026-12-23: 未婚者割合の分母を直したとき、人口の比較ページが 500 になった)。
 */
const MOVED_RECIPES: readonly (readonly [LegacyStatParams, string])[] = [
  // 農業産出額は生産農業所得統計のファイルから直接取り込むようになり、e-Stat の番号を持たない
  [{ statsDataId: '0000010103', cdCat01: 'C3101' }, 'agricultural-output'],
  ...(['25-29', '30-34', '35-39', '40-44', '45-49'] as const).flatMap((age, index) =>
    (['male', 'female'] as const).map(
      (sex, sexIndex) =>
        [
          { statsDataId: '0000010201', cdCat01: `#A0410${index + 4}0${sexIndex + 1}` },
          `unmarried-ratio-${sex}-${age}`,
        ] as const
    )
  ),
];

const metricKeysByRecipe = (() => {
  const byRecipe = new Map<string, string[]>();
  for (const config of Object.values(METRICS_REGISTRY)) {
    const recipe = buildRecipe(config);
    // 年の補完 (ops.supplements・ops.retained) だけで derived になった metric は、主出典と同じ系列に年を足しただけなので
    // 旧パラメータから解決してよい (R2 の正典を読むため、補完年も含めて返る)。それ以外の変換は解決しない。
    const transformOps = Object.keys(recipe.ops ?? {}).filter((op) => op !== 'supplements' && op !== 'retained');
    if (!recipe.estatParams || (recipe.derived && transformOps.length > 0)) continue;
    const key = recipeKey(recipe.estatParams as LegacyStatParams);
    const keys = byRecipe.get(key) ?? [];
    keys.push(config.key);
    byRecipe.set(key, keys);
  }
  for (const [params, metricKey] of MOVED_RECIPES) {
    const key = recipeKey(params);
    byRecipe.set(key, [...(byRecipe.get(key) ?? []), metricKey]);
  }
  for (const keys of byRecipe.values()) {
    keys.sort((left, right) => {
      const activeDiff =
        Number(METRICS_REGISTRY[right]?.isActive) -
        Number(METRICS_REGISTRY[left]?.isActive);
      return activeDiff || left.localeCompare(right);
    });
  }
  return byRecipe;
})();

const cachedReadMetric = cache(
  async (metricKey: string, includeJapan: boolean) => {
    const [prefecture, japan] = await Promise.all([
      readStatsValues(metricKey, 'prefecture'),
      includeJapan ? readJapanSeries(metricKey) : Promise.resolve(null),
    ]);
    return { prefecture, japan };
  }
);

function candidateMetricKeys(params: LegacyStatParams): string[] {
  if (Object.keys(params).some((key) => UNSUPPORTED_FILTER_RE.test(key)))
    return [];
  return metricKeysByRecipe.get(recipeKey(params)) ?? [];
}

function filterRows(
  rows: StatsSchema[],
  areaCode: string | null,
  params: LegacyStatParams
): StatsSchema[] {
  const targetArea =
    typeof params.cdArea === 'string' ? params.cdArea : areaCode;
  const targetYear = typeof params.cdTime === 'string' ? params.cdTime : null;
  const yearFrom =
    typeof params.cdTimeFrom === 'string' ? params.cdTimeFrom : null;
  const yearTo = typeof params.cdTimeTo === 'string' ? params.cdTimeTo : null;
  return rows.filter(
    (row) =>
      (targetArea === null || row.areaCode === targetArea) &&
      (targetYear === null || row.yearCode === targetYear) &&
      (yearFrom === null || row.yearCode >= yearFrom) &&
      (yearTo === null || row.yearCode <= yearTo)
  );
}

async function readMetricRows(metricKey: string, includeJapan: boolean): Promise<StatsSchema[] | null> {
  const config = METRICS_REGISTRY[metricKey];
  const { prefecture, japan } = await cachedReadMetric(
    metricKey,
    includeJapan
  );
  if (!config || !prefecture) return null;
  return [
    ...prefecture.rows.map((row) => ({
      ...row,
      metricKey,
      unit: row.unit ?? config.unit,
    })),
    ...(japan?.rows ?? []).map((row) => ({
      areaCode: NATIONAL_AREA_CODE,
      areaName: '全国',
      yearCode: row.yearCode,
      yearName: row.yearName,
      metricKey,
      value: row.value,
      unit: row.unit,
    })),
  ];
}

async function readCompatibleRows(
  areaCode: string | null,
  params: LegacyStatParams
): Promise<StatsSchema[] | null> {
  const candidates = candidateMetricKeys(params);
  // 全国 (00000) を求められたときも全国の系列を読む。旧: 地域を指定しないときだけ読み、全国を指定すると
  // 都道府県の値の中から全国を探して 0 件になり、ランキングの「〇〇の推移」(全国の値と推移のカード) が空だった (2026-10-30)
  const includeJapan = areaCode === null || isNationalAreaCode(areaCode);
  for (const metricKey of candidates) {
    const rows = await readMetricRows(metricKey, includeJapan);
    if (!rows) continue;
    const filtered = filterRows(rows, areaCode, params);
    if (filtered.length > 0) return filtered;
  }
  return null;
}

/**
 * 旧e-Stat parameter契約をMetricConfigへ決定的に逆引きし、正典R2だけを読む。
 * 未登録・曖昧な生requestは直APIへfallbackせずno-dataにする。
 */
export async function fetchEstatData(
  areaCode: string,
  params: LegacyStatParams
): Promise<{ data: StatsSchema[] } | { error: string }> {
  try {
    const rows = await readCompatibleRows(areaCode, params);
    if (!rows) return { error: 'データが見つかりません' };
    return { data: rows };
  } catch (error) {
    logger.warn(
      {
        error: error instanceof Error ? error.message : error,
        areaCode,
        params,
      },
      'R2互換データ取得失敗'
    );
    return { error: 'データの取得に失敗しました' };
  }
}

/** 指標キーを指定した図の値を返す。 */
export async function fetchMetricData(
  areaCode: string,
  metricKey: string
): Promise<{ data: StatsSchema[] } | { error: string }> {
  try {
    const rows = await readMetricRows(metricKey, isNationalAreaCode(areaCode));
    const data = (rows ?? []).filter((row) => row.areaCode === areaCode);
    return data.length > 0 ? { data } : { error: 'データが見つかりません' };
  } catch (error) {
    logger.warn(
      { error: error instanceof Error ? error.message : error, areaCode, metricKey },
      '指標データ取得失敗'
    );
    return { error: 'データの取得に失敗しました' };
  }
}

/** 全都道府県（利用可能なら全国系列も含む）の正典R2データを返す。 */
export async function fetchEstatDataAllAreas(
  params: LegacyStatParams
): Promise<{ data: StatsSchema[] } | { error: string }> {
  try {
    const rows = await readCompatibleRows(null, params);
    if (!rows) return { error: 'データが見つかりません' };
    return { data: rows };
  } catch (error) {
    logger.warn(
      { error: error instanceof Error ? error.message : error, params },
      'R2互換全都道府県データ取得失敗'
    );
    return { error: 'データの取得に失敗しました' };
  }
}

/** 階層データのカテゴリごとにMetricConfigへ解決し、R2系列を結合する。 */
export async function fetchEstatDataWithCategories(
  areaCode: string,
  statsDataId: string,
  categoryCodes: string[]
): Promise<{ data: StatsSchema[] } | { error: string }> {
  const results = await Promise.all(
    categoryCodes.map((cdCat01) =>
      fetchEstatData(areaCode, { statsDataId, cdCat01 })
    )
  );
  if (results.some((result) => 'error' in result)) {
    return { error: 'データが見つかりません' };
  }
  // 呼び出し側 (attribute-matrix / sunburst / treemap) は metricKey を分類コードとして突き合わせる。
  // R2 の正典を読むようになってから metricKey は指標キー (例 unmarried-ratio-male-25-29) になったので、
  // 要求した分類コードに付け直して、この関数の元の約束 (キー = 分類コード) を保つ。
  return {
    data: results.flatMap((result, index) =>
      'data' in result
        ? result.data.map((row) => ({ ...row, metricKey: categoryCodes[index] }))
        : []
    ),
  };
}
