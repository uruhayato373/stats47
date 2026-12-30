import "server-only";

import { cache } from "react";

import { readAllYearsRankingValuesFromR2, readRankingItemFromR2 } from "@stats47/ranking/server";
import { isOk, ok, type AreaType, type Result } from "@stats47/types";

import type { RankingValue } from "@stats47/ranking";

/**
 * 失敗した取得 (失敗の結果、または例外) を 1 回だけ取り直す。
 * R2 に無い指標は成功 (null や空の配列) で返るので取り直さない。2 回目の結果はそのまま返す。
 */
export async function readWithOneRetry<T>(read: () => Promise<Result<T, Error>>): Promise<Result<T, Error>> {
  try {
    const first = await read();
    if (isOk(first)) return first;
  } catch {
    // 下で取り直す
  }
  return read();
}

/**
 * テーマのページが 1 回のリクエストで読む指標の定義 (app/ranking/<key>/item.json)。
 *
 * 題と説明文を作る段 (theme-seo.ts の readThemeLeadFact) と本文の段 (load-theme-data.ts) が同じ指標を別々に読んでいたので、
 * React の cache() でリクエストごとに 1 回にまとめる (CF-RENDER-CPU-01)。次のリクエストは必ず読み直す。
 * cache() は失敗の結果も覚えるので、取り直しは覚える関数の内側に置く (外側で取り直すと、覚えた失敗が返るだけになる)。
 */
export const readThemeRankingItem = cache((rankingKey: string, areaType: AreaType) =>
  readWithOneRetry(() => readRankingItemFromR2(rankingKey, areaType)),
);

/**
 * 各年の都道府県平均。県系列を取得できないときの推移用で、公式の全国値とは区別する。
 */
function buildNationalSeries(
  allYears: RankingValue[],
): { year: number; value: number }[] {
  const byYear = new Map<number, number[]>();
  for (const v of allYears) {
    if (typeof v.value !== "number" || !Number.isFinite(v.value)) continue;
    const y = Number(String(v.yearCode).slice(0, 4));
    if (!Number.isFinite(y)) continue;
    const arr = byYear.get(y);
    if (arr) arr.push(v.value);
    else byYear.set(y, [v.value]);
  }
  return [...byYear.entries()]
    .map(([year, vals]) => ({
      year,
      value: vals.reduce((a, b) => a + b, 0) / vals.length,
    }))
    .sort((a, b) => a.year - b.year);
}

/**
 * テーマのページが 1 回のリクエストで読む都道府県の値 (app/ranking/<key>/values.json)。まとめ方は上と同じ。
 *
 * 返すのは最新年の値と年ごとの平均だけで、全年の行は残さない。cache() は結果をリクエストの終わりまで持つので、
 * 全年の行を返すと全指標の全年分がメモリに積み上がる。家計の食費のテーマは 202 指標・約 43MB あり、
 * 本番で中身の無い 503 が続いた (2026-12-30。Workers のメモリの上限は 128MB)。
 */
export const readThemePrefectureValues = cache(async (rankingKey: string, latestYearCode: string) => {
  const result = await readWithOneRetry(() => readAllYearsRankingValuesFromR2(rankingKey, "prefecture"));
  if (!isOk(result)) return result;
  const year = latestYearCode.slice(0, 4);
  return ok({
    values: result.data.filter((v) => String(v.yearCode).slice(0, 4) === year),
    nationalSeries: buildNationalSeries(result.data),
  });
});
