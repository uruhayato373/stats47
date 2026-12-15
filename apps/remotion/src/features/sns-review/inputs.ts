import { createHash } from 'node:crypto';

export type Row = {
  areaCode: string;
  yearCode: string;
  value: number | null;
  unit: string;
  areaName: string;
};
type Payload = { metricKey: string; entityKind: string; rows: Row[] };
export function observations(
  data: Payload,
  key: string,
  year: number,
  city: boolean,
  unit: string
) {
  if (
    data.metricKey !== key ||
    data.entityKind !== (city ? 'city' : 'prefecture')
  )
    throw Error(key + ' 地域または指標が不一致');
  const values: Record<string, number | null> = {};
  for (const row of data.rows) {
    if (row.yearCode !== String(year) || row.areaCode === '00000') continue;
    if (
      !/^\d{5}$/.test(row.areaCode) ||
      (!city && (!row.areaCode.endsWith('000') || Number(row.areaCode) > 47000))
    )
      throw Error(key + ' 地域コードが不正');
    const code = city ? row.areaCode : row.areaCode.slice(0, 2);
    if (
      code in values ||
      row.unit !== unit ||
      (row.value !== null && !Number.isFinite(row.value))
    )
      throw Error(key + ' 重複・単位・値を確認');
    values[code] = row.value;
  }
  if (
    !city &&
    !Array.from({ length: 47 }, (_, i) => String(i + 1).padStart(2, '0')).every(
      (code) => values[code] != null
    )
  )
    throw Error(key + ' 47地域の値が必要');
  if (!Object.keys(values).length) throw Error(key + ' 対象年なし');
  return Object.fromEntries(
    Object.entries(values).sort(([a], [b]) => a.localeCompare(b))
  );
}
export const digest = (input: unknown) =>
  createHash('sha256').update(JSON.stringify(input)).digest('hex');
export const growth = (n: number | null | undefined) =>
  n == null ? 'missing' : n > 0 ? 'up' : 'other';
