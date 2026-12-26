import { isPrefectureAreaCode } from '@stats47/area/area-code';

import { municipalityLeafName } from '@stats47/ranking';

import type { MunicipalityRankingValue } from '@stats47/ranking/types';

/** 自治体の種別。区は東京都の特別区だけ (政令指定都市の行政区は市の内訳なのでランキングの行に無い) */
export const MUNICIPALITY_KINDS = ['市', '区', '町', '村'] as const;
export type MunicipalityKind = (typeof MUNICIPALITY_KINDS)[number];

export function isMunicipalityKind(value: unknown): value is MunicipalityKind {
  return (MUNICIPALITY_KINDS as readonly unknown[]).includes(value);
}

export interface MunicipalityRankingQuery {
  query?: string;
  prefectureCode?: string;
  kind?: MunicipalityKind;
  page?: number;
  pageSize?: number;
}

/**
 * 自治体名 (部分一致)・都道府県・種別で絞り込んだ全行を順位の順のまま返す。
 * 全国版ページのクライアントの絞り込みはこの判定を使う (条件は URL に載せない)。
 */
export function matchMunicipalityRanking(
  values: readonly MunicipalityRankingValue[],
  options: Pick<MunicipalityRankingQuery, 'query' | 'prefectureCode' | 'kind'>
): MunicipalityRankingValue[] {
  const query = options.query?.trim().toLocaleLowerCase('ja-JP') ?? '';
  const prefectureCode = isPrefectureAreaCode(options.prefectureCode ?? '')
    ? options.prefectureCode
    : undefined;
  return values.filter((value) => {
    if (prefectureCode && value.prefectureCode !== prefectureCode) return false;
    if (options.kind && !municipalityLeafName(value.areaName).endsWith(options.kind)) return false;
    if (query && !value.areaName.toLocaleLowerCase('ja-JP').includes(query)) {
      return false;
    }
    return true;
  });
}

/**
 * 同じ種別 (市・区・町・村) の中での全国順位を、自治体コードごとに返す。
 * 県や自治体名で絞り込む前の全行から数える。全国順位が同じ自治体は、種別の中でも同じ順位にする (次の順位は人数分だけ飛ばす)。
 */
export function rankWithinMunicipalityKind(
  values: readonly MunicipalityRankingValue[],
  kind: MunicipalityKind
): ReadonlyMap<string, number> {
  const ranks = new Map<string, number>();
  let previousRank: number | null = null;
  let kindRank = 0;
  const sameKind = matchMunicipalityRanking(values, { kind }).sort((a, b) => a.rank - b.rank);
  sameKind.forEach((value, index) => {
    if (value.rank !== previousRank) kindRank = index + 1;
    previousRank = value.rank;
    ranks.set(value.areaCode, kindRank);
  });
  return ranks;
}

export function filterMunicipalityRanking(
  values: readonly MunicipalityRankingValue[],
  options: MunicipalityRankingQuery
): {
  rows: MunicipalityRankingValue[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
} {
  const pageSize = Math.min(100, Math.max(10, options.pageSize ?? 50));
  const filtered = matchMunicipalityRanking(values, options);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const requestedPage = Number.isFinite(options.page)
    ? Math.floor(options.page ?? 1)
    : 1;
  const page = Math.min(pageCount, Math.max(1, requestedPage));
  const start = (page - 1) * pageSize;
  return {
    rows: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageCount,
    pageSize,
  };
}
