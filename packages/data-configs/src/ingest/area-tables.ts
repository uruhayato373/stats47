import { to5DigitPrefCode } from "@stats47/area";
import sets from "../../../../data/estat/area-table-sets/sets.json";
import type { SourceConfig } from "../types.js";
import type { EstatFetchResult, EstatValue } from "./estat-fetch.js";

/**
 * 1 県 1 枚に分かれた表の束 (台帳 `estat.area-table-sets`) を、1 枚の表のように読む。
 *
 * e-Stat の長期累年統計や都道府県別統計書は、同じ項目の表を県ごとに 47 枚に分けて載せる。表の中に県の軸が無いので
 * 1 枚ずつ見ると全国だけの表と区別できず、2026-12-31 まで約 190 種類を取り込めていなかった。
 */
export interface AreaTableSet {
  /** 県コード 2 桁 → 表番号 */
  tables: Readonly<Record<string, string>>;
  /** 年が分類の軸に「昭和33年」のように入っている表。コード → 西暦 */
  year?: {
    axis: string;
    codes: Readonly<Record<string, number>>;
    /** 同じコードが別の年を指す県だけの対応。県コード 2 桁 → コード → 西暦 (沖縄の表は復帰の後から始まるので、年のコードがずれる) */
    byPrefecture?: Readonly<Record<string, Readonly<Record<string, number>>>>;
  };
  /** 市区町村が分類の軸にある表の、台帳 `areaMaps` の名前 (県コード → 分類コード → 市区町村コード) */
  municipality?: { axis: string; areaMap: string };
  /** 表の area 軸が市区町村コードをそのまま持つ */
  hasAreaCodes?: boolean;
}

type EstatSourceConfig = Extract<SourceConfig, { kind: "estat" }>;
/** keepsTimeCodes: 束の台帳が時間軸のコードを年に対応づけるので、表の時間コードを書き換えずに返す */
type FetchTable = (statsDataId: string, keepsTimeCodes: boolean) => Promise<EstatFetchResult>;

const SETS = sets.sets as unknown as Readonly<Record<string, AreaTableSet>>;
const AREA_MAPS = sets.areaMaps as unknown as Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>>;
const PINS = ["cdTab", "cdCat01", "cdCat02", "cdCat03", "cdCat04", "cdCat05", "cdCat06", "cdCat07", "cdCat08", "cdCat09"] as const;
const TABLE_WORKERS = 6;
/** 束は 47 枚を丸ごと読む。1 回の取り込みでは約 50 束の指標が名前順に混ざって並ぶので、読み直さない数だけ覚えておく */
const MAX_CACHED_SETS = 60;
const cache = new Map<string, Promise<ReadonlyArray<{ pref: string; result: EstatFetchResult }>>>();

export function areaTableSetOf(id: string): AreaTableSet {
  const set = SETS[id];
  if (!set) throw new Error(`areaTables: 台帳に束 ${id} が無い`);
  return set;
}

async function readSet(set: AreaTableSet, fetchTable: FetchTable) {
  const queue = Object.entries(set.tables);
  const out: Array<{ pref: string; result: EstatFetchResult }> = [];
  await Promise.all(Array.from({ length: TABLE_WORKERS }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) out.push({ pref: next[0], result: await fetchTable(next[1], set.year?.axis === "time") });
  }));
  return out.sort((a, b) => a.pref.localeCompare(b.pref));
}

/** 1 県分の行に地域コードと年を付ける。束の台帳に無いコードの行 (地方・旧市町村・期間の平均など) は捨てる */
export function placeAreaTableRows(set: AreaTableSet, pref: string, rows: readonly EstatValue[], areaMaps = AREA_MAPS): EstatValue[] {
  const codes = set.municipality ? areaMaps[set.municipality.areaMap]?.[pref] : undefined;
  if (set.municipality && !codes) throw new Error(`areaTables: ${set.municipality.areaMap} に県 ${pref} の対応が無い`);
  const years = set.year?.byPrefecture?.[pref] ?? set.year?.codes;
  return rows.flatMap((row) => {
    const area = codes ? codes[String(row[`@${set.municipality!.axis}`])] : set.hasAreaCodes ? row["@area"] : to5DigitPrefCode(pref);
    const year = set.year ? years?.[String(row[`@${set.year.axis}`])] : undefined;
    if (!area || (set.year && year === undefined)) return [];
    return [{ ...row, "@area": area, ...(year === undefined ? {} : { "@time": String(year) }) }];
  });
}

export async function fetchEstatAreaTables(config: EstatSourceConfig, setId: string, fetchTable: FetchTable): Promise<EstatFetchResult> {
  const set = areaTableSetOf(setId);
  if (!Object.values(set.tables).includes(config.statsDataId)) throw new Error(`areaTables: ${config.statsDataId} は束 ${setId} の表ではない`);
  let pending = cache.get(setId);
  if (!pending) {
    pending = readSet(set, fetchTable);
    pending.catch(() => cache.delete(setId));
    cache.set(setId, pending);
    if (cache.size > MAX_CACHED_SETS) cache.delete(cache.keys().next().value!);
  }
  const pins = PINS.flatMap((key) => (config[key] ? [[`@${key[2].toLowerCase()}${key.slice(3)}`, new Set(config[key]!.split(","))] as const] : []));
  const values: EstatValue[] = [];
  const sources: EstatFetchResult["sources"] = [];
  let totalNumber = 0;
  let toNumber = 0;
  for (const { pref, result } of await pending) {
    const rows = result.values.filter((row) => pins.every(([axis, codes]) => codes.has(String(row[axis]))));
    values.push(...placeAreaTableRows(set, pref, rows));
    sources.push(...result.sources);
    totalNumber += result.raw.totalNumber;
    toNumber += result.raw.toNumber;
  }
  return { values, sources, raw: { totalNumber, toNumber } };
}
