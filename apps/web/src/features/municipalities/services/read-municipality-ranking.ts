import 'server-only';

import { cache } from 'react';

import { getMetricConfig } from '@stats47/data-configs';
import { applyMunicipalityYearFormat } from '@stats47/ranking';
import {
  readMunicipalityRankingAiContent,
  readMunicipalityRankingItem,
  readMunicipalityRankingValues,
} from '@stats47/ranking/server';

import { createLimiter } from '@/lib/create-limiter';

async function readItemAndValues(rankingKey: string) {
  const [item, values] = await Promise.all([
    readMunicipalityRankingItem(rankingKey),
    readMunicipalityRankingValues(rankingKey),
  ]);
  const config = getMetricConfig(rankingKey);
  return config ? applyMunicipalityYearFormat({ item, values }, config.yearFormat) : { item, values };
}

type MunicipalityRankingSnapshots = Awaited<ReturnType<typeof readItemAndValues>>;

/** 同時に読む指標の数。1 指標で全国の約 1,700 市区町村の値を開くので、開いている量をこの数までに抑える。 */
const METRIC_READ_CONCURRENCY = 12;

/**
 * item と values をまとめて読む。generateMetadata とページ本体の重複 fetch を request scope で dedupe する。
 * 年名 (題の【2023年】など) は R2 の値でなく指標の定義の yearFormat に従う (暦年なのに「年度」と出ていた。
 * 都道府県のランキングと同じ規約)。
 */
export const readMunicipalityRanking = cache(readItemAndValues);

/**
 * 多くの指標を読み、pick が選んだ分だけを残す (市区町村のテーマのページ。最大 148 指標)。
 *
 * 全国の値を cache() に入れたり、そのまま返したりしない。全指標の全市区町村の値が描画の終わりまでメモリに
 * 積み上がる (都道府県のテーマで本番の 503 が続いた作りと同じ。THEME-R2-FETCH-FANOUT-01)。
 * 読み取りの失敗は投げる。欠けた画面を返すと ISR が 24 時間保存する。
 */
export async function pickFromMunicipalityRankings<T>(
  rankingKeys: readonly string[],
  pick: (
    rankingKey: string,
    item: NonNullable<MunicipalityRankingSnapshots['item']>,
    values: NonNullable<MunicipalityRankingSnapshots['values']>
  ) => T | null
): Promise<T[]> {
  const limit = createLimiter(METRIC_READ_CONCURRENCY);
  const picked = await Promise.all(
    rankingKeys.map((rankingKey) =>
      limit(async () => {
        const { item, values } = await readItemAndValues(rankingKey);
        return item && values ? pick(rankingKey, item, values) : null;
      })
    )
  );
  return picked.filter((entry) => entry !== null);
}

/** 解説 (MUNI-AI-CONTENT-01)。読めない・形が違うときは null にしてランキング本体は出す。 */
export async function readMunicipalityRankingCommentary(rankingKey: string) {
  return readMunicipalityRankingAiContent(rankingKey).catch(() => null);
}
