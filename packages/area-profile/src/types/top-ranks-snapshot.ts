/**
 * 県の「全国1位〜3位の指標」の snapshot — R2 `app/areas/<code>/top-ranks.json`。
 * `/areas/<県>/no1` と、県のトップの要約が読む。選び方は exporters/area-top-ranks.ts だけが決める。
 */
export const AREA_TOP_RANKS_SCHEMA_VERSION = 1;

export interface AreaTopRankItem {
  rankingKey: string;
  /** 表示名 (readerLabel に副題の修飾語を付けたもの) */
  label: string;
  value: number;
  unit: string;
  /** データ年度 (yearName) */
  year: string;
  /** 全国順位 (1〜3) */
  rank: number;
  /** 同じ順位を分け合う県の数 (自県を含む)。1 なら単独 */
  ties: number;
  /** e-Stat 17 軸の categoryKey */
  category: string;
  /** 家計調査 (県庁所在市の値) か */
  isKakei: boolean;
}

export interface AreaTopRanksSnapshot {
  schemaVersion: number;
  areaCode: string;
  areaName: string;
  /** 掲載の条件を満たす指標のうち、この県が 1 位のものの総数 (載せきれない分を含む) */
  firstCount: number;
  /** 順位を調べた指標の総数 (全県共通) */
  poolCount: number;
  /** 全国 1 位 */
  first: AreaTopRankItem[];
  /** 全国 2 位・3 位 */
  runnerUp: AreaTopRankItem[];
}

export function areaTopRanksKeyPath(areaCode: string): string {
  return `app/areas/${areaCode}/top-ranks.json`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseItems(value: unknown, field: string): AreaTopRankItem[] {
  if (!Array.isArray(value)) throw new Error(`area top ranks ${field} must be an array`);
  return value.map((item, index) => {
    if (
      !isRecord(item) ||
      (["rankingKey", "label", "unit", "year", "category"] as const).some((key) => typeof item[key] !== "string") ||
      (["value", "rank", "ties"] as const).some((key) => !Number.isFinite(item[key])) ||
      typeof item.isKakei !== "boolean"
    ) {
      throw new Error(`area top ranks ${field}[${index}] is schema-invalid`);
    }
    return item as unknown as AreaTopRankItem;
  });
}

export function parseAreaTopRanksSnapshot(value: unknown): AreaTopRanksSnapshot {
  if (!isRecord(value)) throw new Error("area top ranks must be an object");
  if (value.schemaVersion !== AREA_TOP_RANKS_SCHEMA_VERSION) throw new Error("area top ranks schemaVersion is unsupported");
  if (typeof value.areaCode !== "string" || typeof value.areaName !== "string") {
    throw new Error("area top ranks code and name must be strings");
  }
  if (!Number.isFinite(value.firstCount) || !Number.isFinite(value.poolCount)) {
    throw new Error("area top ranks counts must be finite");
  }
  return {
    schemaVersion: AREA_TOP_RANKS_SCHEMA_VERSION,
    areaCode: value.areaCode,
    areaName: value.areaName,
    firstCount: value.firstCount as number,
    poolCount: value.poolCount as number,
    first: parseItems(value.first, "first"),
    runnerUp: parseItems(value.runnerUp, "runnerUp"),
  };
}
