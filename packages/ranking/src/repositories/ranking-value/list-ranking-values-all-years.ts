import "server-only";

import { logger } from "@stats47/logger/server";
import { readStatsValues } from "@stats47/stats-r2";
import { err, ok, type Result } from "@stats47/types";
import type { AreaType } from "@stats47/types";
import type { RankingValue } from "../../types";
import { NATIONAL_AREA_CODE } from "@stats47/area";
import { rankByValue } from "../../utils/rank-by-value";

/**
 * 全年分の RankingValue を R2 から一括取得 (Bar Chart Race 用)。
 * 全国値 (areaCode "00000") は除外。
 * 順位から外した参考値 (推計の人数が下限未満) は入れない。順位を持たない年は配信と同じく値から付ける。
 * Phase 6 以降: `app/stats/<metric>/values.json` (R2) から読む。
 */
export async function listRankingValuesAllYears(
  rankingKey: string,
  areaType: AreaType,
): Promise<Result<RankingValue[], Error>> {
  try {
    if (areaType === "national") return ok([]);
    const payload = await readStatsValues(rankingKey, areaType);
    if (!payload) return ok([]);

    const rows = payload.rows.filter(
      (r) => r.areaCode !== NATIONAL_AREA_CODE && r.value !== null && r.reference !== true,
    );
    const rankedYears = new Set(rows.filter((r) => r.rank != null).map((r) => String(r.yearCode)));
    const unrankedYears = new Map<string, typeof rows>();
    for (const row of rows) {
      const year = String(row.yearCode);
      if (!rankedYears.has(year)) unrankedYears.set(year, [...(unrankedYears.get(year) ?? []), row]);
    }
    const derived = [...unrankedYears.values()].flatMap((yearRows) => rankByValue(yearRows));

    const values: RankingValue[] = [...rows.filter((r) => r.rank != null), ...derived]
      .map((row) => ({
        areaType,
        areaCode: row.areaCode,
        areaName: row.areaName,
        yearCode: String(row.yearCode),
        yearName: row.yearName,
        metricKey: rankingKey,
        value: Number(row.value),
        unit: row.unit ?? "",
        rank: Number(row.rank),
      }));

    return ok(values);
  } catch (error) {
    logger.error({ error, rankingKey, areaType }, "listRankingValuesAllYears: failed");
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}
