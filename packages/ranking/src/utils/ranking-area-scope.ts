import { PREFECTURE_CAPITAL_CITY_NAMES } from "@stats47/area";

/** ランキングの 47 行が何の値か。名前の列・題・FAQ・構造化データが同じ呼び方を使う */
export interface RankingAreaScope {
  /** 地域の呼び方 (「1位の都道府県」「県庁所在市別」) */
  name: string;
  /** 件数の単位 (「47都道府県」「47市」) */
  countNoun: string;
}

export const PREFECTURE_SCOPE: RankingAreaScope = { name: "都道府県", countNoun: "都道府県" };
/** 家計調査のように、値が県全体ではなく県庁所在市 (東京都は区部) の指標 */
export const CAPITAL_CITY_SCOPE: RankingAreaScope = { name: "県庁所在市", countNoun: "市" };

/** 県の行の名前を県庁所在市の名前に替える。全国の行など対応の無い行はそのまま返す */
export function withCapitalCityNames<T extends { areaCode: string; areaName: string }>(rows: readonly T[]): T[] {
  return rows.map((row) => {
    const name = PREFECTURE_CAPITAL_CITY_NAMES[row.areaCode];
    return name ? { ...row, areaName: name } : row;
  });
}

/** 同じ順位の地域をまとめて書くとき、名前を並べる上限。超えたら「北海道など12都道府県」と書く */
const MAX_TIED_NAMES = 3;

/** 同じ順位の地域名 (「新潟県・福井県」)。1 つだけ選んで書くと、同率のほかの地域が抜ける */
export function tiedAreaNames(names: readonly string[], countNoun: string): string {
  if (names.length <= MAX_TIED_NAMES) return names.join("・");
  return `${names[0]}など${names.length}${countNoun}`;
}
