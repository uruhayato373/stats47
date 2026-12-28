/** 多い順に足して、合計の share (既定 80%) に届くまでのページ数。値の記録が無いページは数えない。合計が 0 なら null */
export function pagesForShare(values: ReadonlyArray<number | null>, share = 0.8): number | null {
  const sorted = values.filter((v): v is number => v != null && v > 0).sort((a, b) => b - a);
  const total = sorted.reduce((a, b) => a + b, 0);
  if (!total) return null;
  let sum = 0;
  return sorted.findIndex((v) => (sum += v) >= total * share) + 1;
}
