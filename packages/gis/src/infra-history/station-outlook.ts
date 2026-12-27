import { PREFECTURE_COUNT, PREFECTURE_LIST_2DIGIT } from "@stats47/area";

/**
 * 県ごとの「駅の周りの人口は2050年にどうなるか」(`app/geo/history/railway/outlook.json`)。
 *
 * 計算と検算は `geo-analysis/growth/station-outlook.ts` が持つ (駅から 1km 以内の 500m 区画の人口を 2020 年と 2050 年で比べる)。
 * ここは検算を通った集計を画面用の形にするだけ。
 */
export interface StationOutlookStation {
  readonly name: string;
  readonly cityName: string;
  readonly around2020: number;
  readonly around2050: number;
  readonly changePct: number;
}

export interface StationOutlook {
  /** 県内の駅の数 (乗換駅は 1 駅) */
  readonly stations: number;
  /** 2020 年に 1km 以内に 200 人以上が住む駅の数。下の 2 つの分母 */
  readonly compared: number;
  /** 2050 年に周りの人口が 2020 年の半分以下になる駅の数 */
  readonly half: number;
  /** 2050 年に周りの人口が 2020 年以上になる駅の数 */
  readonly grow: number;
  /** 2020 年に周りの人口が多い駅。多い順 */
  readonly largest: readonly StationOutlookStation[];
}

export interface StationOutlookFile {
  readonly schemaVersion: 1;
  readonly national: Pick<StationOutlook, "compared" | "half" | "grow">;
  readonly prefectures: Readonly<Record<string, StationOutlook>>;
}

const LARGEST = 10;

type CsvRow = Readonly<Record<string, string>>;

/** growth の evidence (prefectures.csv・stations.csv) から作る。県の駅の数と一覧の行数が合わなければ止める */
export function buildStationOutlook(prefectures: readonly CsvRow[], stations: readonly CsvRow[]): StationOutlookFile {
  const byPrefecture = prefectures.map((row) => {
    const own = stations.filter((station) => station.pref === row.pref);
    if (own.length !== Number(row.compared)) throw new Error(`${row.pref}: 駅の一覧 ${own.length} 件が集計の ${row.compared} 件と合わない`);
    const largest = own
      .map((station) => ({
        name: station.name,
        cityName: station.cityName.split(" ").slice(1).join(" "),
        around2020: Number(station.around2020),
        around2050: Number(station.around2050),
        changePct: Number(station.changePct),
      }))
      .sort((a, b) => b.around2020 - a.around2020)
      .slice(0, LARGEST);
    return [row.pref, { stations: Number(row.stations), compared: own.length, half: Number(row.half), grow: Number(row.grow), largest }] as const;
  });
  const sum = (key: "compared" | "half" | "grow") => byPrefecture.reduce((total, [, pref]) => total + pref[key], 0);
  const file = {
    schemaVersion: 1 as const,
    national: { compared: sum("compared"), half: sum("half"), grow: sum("grow") },
    prefectures: Object.fromEntries(byPrefecture),
  };
  if (!parseStationOutlook(file)) throw new Error("駅の周りの人口の集計が 47 県そろわないか、数でない値がある");
  return file;
}

/** R2 の outlook.json を厳格に読む。県の欠け・数でない値があれば null (欠けた県を推測で埋めない) */
export function parseStationOutlook(value: unknown): StationOutlookFile | null {
  if (!isRecord(value) || value.schemaVersion !== 1 || !hasCounts(value.national)) return null;
  const prefectures = value.prefectures;
  if (!isRecord(prefectures) || Object.keys(prefectures).length !== PREFECTURE_COUNT) return null;
  if (!PREFECTURE_LIST_2DIGIT.every(({ code }) => isOutlook(prefectures[code]))) return null;
  return value as unknown as StationOutlookFile;
}

function hasCounts(value: unknown): value is Record<string, number> {
  if (!isRecord(value) || ![value.compared, value.half, value.grow].every(isCount)) return false;
  const counts = value as Record<string, number>;
  return counts.compared > 0 && counts.half + counts.grow <= counts.compared;
}

function isOutlook(value: unknown): value is StationOutlook {
  if (!isRecord(value) || !hasCounts(value)) return false;
  const { stations, compared, largest } = value as Record<string, unknown>;
  if (!isCount(stations) || stations < (compared as number) || !Array.isArray(largest) || largest.length === 0) return false;
  return largest.every(
    (item) =>
      isRecord(item) &&
      typeof item.name === "string" && item.name !== "" &&
      typeof item.cityName === "string" && item.cityName !== "" &&
      isCount(item.around2020) && isCount(item.around2050) &&
      typeof item.changePct === "number" && Number.isFinite(item.changePct),
  );
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
