import "server-only";

import { logger } from "@stats47/logger/server";
import { createSnapshotReader } from "@stats47/r2-storage/server";

import {
  areaTopRanksKeyPath,
  parseAreaTopRanksSnapshot,
  type AreaTopRanksSnapshot,
} from "../types/top-ranks-snapshot";

/**
 * R2 `app/areas/<code>/top-ranks.json` (県が全国 1〜3 位の指標) を読む。無い県は null、読み取り失敗は例外。
 * build 時 (NEXT_PHASE=phase-production-build) は null。
 */
export async function readAreaTopRanksFromR2(
  areaCode: string,
): Promise<AreaTopRanksSnapshot | null> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return null;
  }
  const result = await createSnapshotReader({
    key: areaTopRanksKeyPath(areaCode),
    label: `area-top-ranks:${areaCode}`,
    parse: parseAreaTopRanksSnapshot,
    select: (snapshot) => snapshot,
  }).readResult();
  if (result.status === "ok" || result.status === "stale") return result.data;
  if (result.status === "no-data") return null;
  logger.error({ areaCode, status: result.status, error: result.error.message }, "readAreaTopRanksFromR2: failed");
  throw result.error;
}
