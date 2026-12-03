/** national-average-wording.mjs の型 (TS の生成スクリプトから読むため。使う関数だけ) */
export function applyReplacement<T extends object>(
  row: T,
  label: string,
  context?: { hasPublishedNational?: boolean },
): { row: T; replaced: number; remaining: number };
