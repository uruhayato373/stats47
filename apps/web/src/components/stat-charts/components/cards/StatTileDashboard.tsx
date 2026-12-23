import { cn } from "@stats47/components";
import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { logger } from "@stats47/logger";
import { formatValueWithPrecision, resolveValuePrecision } from "@stats47/utils";
import { TrendingDown, TrendingUp } from "lucide-react";

import { ChartErrorState } from "@/components/charts/ChartState";
import { StatTile } from "@/components/surface";

import { toStatTileData } from "../../adapters";
import { fetchEstatData, fetchMetricData } from "../../services";
import { parseTitle } from "../../utils/parseTitle";

import type { DashboardItemProps } from "../../types";

const TREND = {
  increase: { className: "text-positive", Icon: TrendingUp },
  decrease: { className: "text-negative", Icon: TrendingDown },
  neutral: { className: "text-muted-foreground", Icon: null },
} as const;

/**
 * componentType `kpi-card` の取得と組み立て。e-Stat の最新値と前年からの増減を、共通の数値タイル (StatTile) で描く:
 * 名前 → 値 + 増減 → 年。自前の枠は持たない。
 */
export async function StatTileDashboard({ common, config }: DashboardItemProps<"kpi-card">) {
  const { title, area } = common;
  const { estatParams, rankingKeys, unit: initialUnit } = config;
  const metricKey = rankingKeys?.[0];

  if (!estatParams && !metricKey) {
    return <ChartErrorState title={title} message="設定エラー: APIパラメータがありません" />;
  }

  const request = estatParams ? fetchEstatData(area.areaCode, estatParams) : fetchMetricData(area.areaCode, metricKey ?? "");
  const result = await request.catch((error: unknown) => {
    logger.error({ error }, "StatTileDashboardのデータ取得に失敗しました");
    return { error: "データの取得に失敗しました" };
  });
  if ("error" in result) {
    return <ChartErrorState title={title} message={result.error} />;
  }

  const { value, unit: dataUnit, year, changeRate, changeDirection } = toStatTileData(result.data);
  const unit = dataUnit ?? initialUnit;
  const { main, sub } = parseTitle(title);
  const trend = changeRate !== null && changeDirection ? TREND[changeDirection] : null;

  return (
    <StatTile
      label={
        <>
          {main}
          {sub && <span className="mt-0.5 block text-xs text-muted-foreground">{sub}</span>}
        </>
      }
      value={value === null ? "---" : formatValueWithPrecision(value, resolveValuePrecision([value]))}
      unit={unit ? formatUnitForDisplay(unit) : undefined}
      badge={
        trend && changeRate !== null ? (
          <span className={cn("flex items-center gap-0.5 text-xs font-medium", trend.className)}>
            {trend.Icon && <trend.Icon className="size-3" aria-hidden="true" />}
            {changeRate > 0 ? "+" : ""}
            {changeRate}%
          </span>
        ) : undefined
      }
      meta={year ?? undefined}
    />
  );
}
