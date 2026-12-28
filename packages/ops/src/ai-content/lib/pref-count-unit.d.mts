/** pref-count-unit.mjs の型 (TS の生成スクリプトから読むため。使う関数だけ) */
export function fixRowPrefCountUnit<T extends object>(
  row: T,
  areas: readonly { areaName: string; value: number; rank: number }[],
): { row: T; found: { field: string; raw: string }[] };
