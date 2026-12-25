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
  return [...picked].slice(0, max);
}
