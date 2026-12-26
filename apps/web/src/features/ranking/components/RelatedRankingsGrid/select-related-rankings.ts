import { yearCodeOf } from "../../../survey/survey-latest-year";

/** 選別に必要な最小限のランキング項目 */
export interface RelatedRankingCandidate {
  rankingKey: string;
  title: string;
  groupKey?: string | null;
}

/** 格子が 1 列 (スマホ) のときに出す枚数 (2026-11-26 オーナー判断。9 枚が縦に並ぶと長すぎた) */
export const SINGLE_COLUMN_LIMIT = 3;

/**
 * 本文の「同カテゴリの関連ランキング」に出す指標を選ぶ。`items` は分野の注目順。
 *
 * 1. 同じ groupKey の指標 (漁業の各指標など、関連する指標のまとまり)、続いて同じ題の指標
 * 2. 先頭 3 件 (スマホで見える分) に足りなければ、分野の注目順で埋める
 * 3. 残りは、一覧で今のランキングの次に並ぶ指標 (末尾の次は先頭へ戻る)
 * 4. 一覧で次に並ぶ指標は、枠が埋まっていても最後の 1 枠で必ず出す。大きいまとまりが 2 で枠を使い切ると、
 *    その後ろの指標がどのランキングからもリンクされなくなる (2026-12-26 実測で 15 件)
 *
 * 3 は、どの指標にも同じ数のリンクが届くようにするため。分野の先頭だけを全ページに並べると、5,253 件中 5,087 件が
 * ほかのランキングからリンクされなくなる (2026-12-25 実測。それまでは右レールの一覧 20 件が受け持っていた)。
 */
export function selectRelatedRankings<T extends RelatedRankingCandidate>(
  items: T[],
  rankingKey: string,
  max: number,
): T[] {
  const index = items.findIndex((item) => item.rankingKey === rankingKey);
  const current = items[index];
  const others = items.filter((item) => item.rankingKey !== rankingKey);
  const following = index < 0 ? others : [...items.slice(index + 1), ...items.slice(0, index)];

  const picked = new Set<T>();
  if (current?.groupKey) {
    for (const item of following) if (item.groupKey === current.groupKey) picked.add(item);
  }
  if (current) {
    for (const item of following) if (item.title === current.title) picked.add(item);
  }
  for (const item of others) {
    if (picked.size >= SINGLE_COLUMN_LIMIT) break;
    picked.add(item);
  }
  for (const item of following) picked.add(item);
  const selected = [...picked].slice(0, max);
  const next = following[0];
  if (next && selected.length > 0 && !selected.includes(next)) selected[selected.length - 1] = next;
  return selected;
}

/**
 * 本文の格子に出す指標。最新年の無い指標は地図を作れないので外す (今のランキングは、近い指標を選ぶ基準なので残す)。
 * 公開 URL の監査も同じ関数で、ページが出すリンクを数える。
 */
export function selectGridRankings<T extends RelatedRankingCandidate & { latestYear?: unknown }>(
  items: T[],
  rankingKey: string,
  max: number,
): T[] {
  return selectRelatedRankings(
    items.filter((item) => item.rankingKey === rankingKey || yearCodeOf(item.latestYear) !== null),
    rankingKey,
    max,
  );
}
