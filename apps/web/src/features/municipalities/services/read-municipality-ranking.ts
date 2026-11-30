import 'server-only';

import { cache } from 'react';

import { getMetricConfig } from '@stats47/data-configs';
import { applyMunicipalityYearFormat } from '@stats47/ranking';
import {
  readMunicipalityRankingAiContent,
  readMunicipalityRankingItem,
  readMunicipalityRankingValues,
} from '@stats47/ranking/server';

/**
 * item と values をまとめて読む。generateMetadata とページ本体の重複 fetch を request scope で dedupe する。
 * 年名 (題の【2023年】など) は R2 の値でなく指標の定義の yearFormat に従う (暦年なのに「年度」と出ていた。
 * 都道府県のランキングと同じ規約)。
 */
export const readMunicipalityRanking = cache(async (rankingKey: string) => {
  const [item, values] = await Promise.all([
    readMunicipalityRankingItem(rankingKey),
    readMunicipalityRankingValues(rankingKey),
  ]);
  const config = getMetricConfig(rankingKey);
  return config ? applyMunicipalityYearFormat({ item, values }, config.yearFormat) : { item, values };
});

/** 解説 (MUNI-AI-CONTENT-01)。読めない・形が違うときは null にしてランキング本体は出す。 */
export async function readMunicipalityRankingCommentary(rankingKey: string) {
  return readMunicipalityRankingAiContent(rankingKey).catch(() => null);
}
