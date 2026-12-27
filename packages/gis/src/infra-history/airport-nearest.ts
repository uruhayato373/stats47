import { PREFECTURE_COUNT, PREFECTURE_LIST_2DIGIT } from "@stats47/area";

/**
 * 県ごとの「いちばん近い空港」(`app/geo/history/airport/nearest.json`)。
 *
 * 計算と検算は `geo-analysis/growth/distance-metrics.ts airport` が持つ (500m 区画の中心から、2021年度に定期便の
 * あった空港までの直線距離を 2020 年の人口で数える)。ここは検算を通った集計を画面用の形にするだけ。
 */
export interface AirportNearest {
  /** 県内にある、定期便のある空港の数 */
  readonly airports: number;
  /** いちばん近い空港までの直線距離の平均 (人口で重み付け) */
  readonly meanKm: number;
  /** いちばん近い空港が 50km より遠い人の割合 (%) */
  readonly over50kmPct: number;
  /** いちばん近い空港ごとの人口の割合 (%)。多い順、全件 */
  readonly nearest: ReadonlyArray<{ readonly name: string; readonly sharePct: number }>;
}

export interface AirportNearestFile {
  readonly schemaVersion: 1;
  readonly populationYear: number;
  readonly prefectures: Readonly<Record<string, AirportNearest>>;
}

const POPULATION_YEAR = 2020;
/** 小数 1 桁に丸めた割合の和が 100 からずれてよい幅 */
const SHARE_SUM_TOLERANCE = 0.5;

type CsvRow = Readonly<Record<string, string>>;

/** growth の evidence (prefectures.csv・nearest.csv) から作る。47 県・割合の和がそろわなければ止める */
export function buildAirportNearest(prefectures: readonly CsvRow[], nearest: readonly CsvRow[]): AirportNearestFile {
  const file = {
    schemaVersion: 1 as const,
    populationYear: POPULATION_YEAR,
    prefectures: Object.fromEntries(
      prefectures.map((row) => [
        row.pref,
        {
          airports: Number(row.facilities),
          meanKm: Number(row.meanKm),
          over50kmPct: Number(row.farPct),
          nearest: nearest
            .filter((item) => item.pref === row.pref)
            .map((item) => ({ name: item.facility, sharePct: Number(item.sharePct) })),
        },
      ]),
    ),
  };
  if (!parseAirportNearest(file)) throw new Error("最寄りの空港の集計が 47 県そろわないか、割合の和が 100% にならない");
  return file;
}

/** R2 の nearest.json を厳格に読む。県の欠け・割合の和のずれがあれば null (欠けた県を推測で埋めない) */
export function parseAirportNearest(value: unknown): AirportNearestFile | null {
  if (!isRecord(value) || value.schemaVersion !== 1 || value.populationYear !== POPULATION_YEAR) return null;
  const prefectures = value.prefectures;
  if (!isRecord(prefectures) || Object.keys(prefectures).length !== PREFECTURE_COUNT) return null;
  if (!PREFECTURE_LIST_2DIGIT.every(({ code }) => isAirportNearest(prefectures[code]))) return null;
  return value as unknown as AirportNearestFile;
}

function isAirportNearest(value: unknown): value is AirportNearest {
  if (!isRecord(value) || !Array.isArray(value.nearest) || value.nearest.length === 0) return false;
  if (!Number.isInteger(value.airports) || !isAmount(value.airports) || !isAmount(value.meanKm)) return false;
  if (!isAmount(value.over50kmPct) || value.over50kmPct > 100) return false;
  const shares: number[] = [];
  for (const item of value.nearest) {
    if (!isRecord(item) || typeof item.name !== "string" || item.name === "" || !isAmount(item.sharePct)) return false;
    shares.push(item.sharePct);
  }
  if (shares.some((share, index) => index > 0 && share > shares[index - 1])) return false;
  return Math.abs(shares.reduce((sum, share) => sum + share, 0) - 100) <= SHARE_SUM_TOLERANCE;
}

function isAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
