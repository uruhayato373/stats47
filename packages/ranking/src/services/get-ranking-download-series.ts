import "server-only";

import { isOk, ok } from "@stats47/types";
import type { AreaType, Result } from "@stats47/types";

import { readRankingItemFromR2 } from "../repositories/ranking-item";
import {
  readAllYearsNormalizedRankingValuesFromR2,
  readAllYearsRankingValuesWithReferencesFromR2,
} from "../repositories/ranking-value";
import { BASIS_LABELS as NORMALIZED_BASIS_LABELS } from "../scripts/lib/normalized-values-core";
import type { RankingDownloadRow } from "../utils/build-download-csv";

/** 基準の表示名 (事前生成と同じ表を使う。分母の文言は分母の型から作る) */
const BASIS_LABELS: Record<string, string> = NORMALIZED_BASIS_LABELS;

/** ダウンロード用の 1 基準系列 (CSV/JSON 整形の入力)。 */
export interface RankingDownloadSeries {
  basisKey: string;
  basisLabel: string;
  /** 別の指標の公表値を出す系列だけ、その指標のキー (出典が元指標と違うことがある) */
  sourceMetricKey?: string;
  values: RankingDownloadRow[];
}

const NORM_TYPES = ["per_population", "per_area"] as const;

/**
 * 1 指標の全年の値。ランキングページと同じ snapshot を読む。順位から外した参考値 (推計の人数が下限未満) は、
 * 順位を null にし reference の印を付けて同じ並びに入れる (観測値の順位の欠けを 0 にすると、通常の順位と区別できない)。
 */
async function readMetricRows(rankingKey: string, areaType: AreaType): Promise<Result<RankingDownloadRow[], Error>> {
  const result = await readAllYearsRankingValuesWithReferencesFromR2(rankingKey, areaType);
  if (!isOk(result)) return result;
  const { values, referenceValues } = result.data;
  return ok([...values, ...referenceValues.map((row) => ({ ...row, rank: null, reference: true as const }))]);
}

/**
 * ランキングのダウンロード用系列を **R2 の配信 snapshot からオンザフライ生成**する
 * (事前 bake しない = R2 肥大化なし、完全DBレス)。
 *
 * - `original`           : ランキングの values.json (全年・参考値を含む)
 * - `per_*`              : ランキングの values-<normType>.json (無ければ空 = 404 相当)
 * - 別の指標のキー       : 元指標の「計算方法」に series として登録したものだけ。その指標の values を読む
 * - `all-bases`          : original + 存在する正規化系列 + 登録した series を横並び
 *
 * 値が 1 件も無い場合は空配列を返す (route 側で 404)。総数で代用しない。
 * 1 系列でも**読み取りに失敗**したら全体を失敗にする。データの無い系列と同じように省くと、
 * 列の欠けたファイルが完全なものとして edge に長く残る。
 * Route Handler `/api/ranking/[key]/download` から呼ばれる。
 */
export async function getRankingDownloadSeries(
  rankingKey: string,
  areaType: AreaType,
  basis: string,
): Promise<Result<RankingDownloadSeries[], Error>> {
  const readBasis = async (
    basisKey: string,
    basisLabel: string,
    values: Promise<Result<RankingDownloadRow[], Error>>,
    sourceMetricKey?: string,
  ): Promise<Result<RankingDownloadSeries[], Error>> => {
    const rows = await values;
    if (!isOk(rows)) return rows;
    if (rows.data.length === 0) return ok([]);
    return ok([{ basisKey, basisLabel, ...(sourceMetricKey ? { sourceMetricKey } : {}), values: rows.data }]);
  };
  const readOriginal = () => readBasis("original", BASIS_LABELS.original, readMetricRows(rankingKey, areaType));
  if (basis === "original") return readOriginal();

  const readNormalized = (normType: string) =>
    readBasis(
      normType,
      BASIS_LABELS[normType] ?? normType,
      readAllYearsNormalizedRankingValuesFromR2(rankingKey, areaType, normType),
    );
  if ((NORM_TYPES as readonly string[]).includes(basis)) return readNormalized(basis);

  const itemResult = await readRankingItemFromR2(rankingKey, areaType);
  if (!isOk(itemResult)) return itemResult;
  const seriesOptions = (itemResult.data?.calculation?.normalizationOptions ?? []).flatMap((option) =>
    option.type === "series" ? [option] : [],
  );
  const readSeries = (option: (typeof seriesOptions)[number]) =>
    readBasis(option.metric, option.label, readMetricRows(option.metric, areaType), option.metric);

  if (basis === "all-bases") {
    const original = await readOriginal();
    if (!isOk(original) || original.data.length === 0) return original;
    const others = await Promise.all([...NORM_TYPES.map(readNormalized), ...seriesOptions.map(readSeries)]);
    const series = [...original.data];
    for (const other of others) {
      if (!isOk(other)) return other;
      series.push(...other.data);
    }
    return ok(series);
  }

  const option = seriesOptions.find((candidate) => candidate.metric === basis);
  return option ? readSeries(option) : ok([]);
}
