import { ChartPanel } from "@stats47/components";
import { logger } from "@stats47/logger";
import {
  readRankingItemFromR2,
  readRankingValuesFromR2,
} from "@stats47/ranking/server";
import { isOk } from "@stats47/types";

import { ChartFooter } from "@/components/charts/ChartFooter";
import { ChartErrorState } from "@/components/charts/ChartState";

import { toRadarChartData } from "../../../adapters";

import { RadarChartDashboardClient } from "./RadarChartDashboardClient";

import type { RadarChartData } from "../../../adapters/toRadarChartData";
import type { DashboardItemProps } from "../../../types";

/** 面として読める最小の軸の数 */
const MIN_RADAR_AXES = 3;

/**
 * レーダーチャートダッシュボードコンポーネント
 *
 * 各軸に対応するランキングキーのデータを R2 partition snapshot から取得し、
 * 順位ベースのスコア（47 中の順位を 0-100 にスケール）で描画する。
 */
export const RadarChartDashboard = async ({
  common,
  config,
}: DashboardItemProps<"radar-chart">) => {
  const { title, area, rankingLink, sourceName, sourceLink } = common;
  const { axes: axesDef, description } = config;
  const areaCode = area.areaCode;

  let chartData: RadarChartData | null = null;
  let fetchErrorMessage: string | null = null;

  try {
    // 各軸のランキングデータを取得
    const axisValues: Record<string, number> = {};
    const resolvedAxes: { key: string; label: string; max: number }[] = [];

    for (const axisDef of axesDef) {
      const rankingKey = axisDef.rankingKey ?? axisDef.key;

      // 最新年度を ranking_items snapshot から解決
      const itemResult = await readRankingItemFromR2(rankingKey, area.areaType);
      if (!isOk(itemResult)) throw itemResult.error;
      const latestYear = itemResult.data?.latestYear?.yearCode;
      if (!latestYear) continue;

      const valuesResult = await readRankingValuesFromR2(
        rankingKey,
        area.areaType,
        latestYear,
      );
      if (!isOk(valuesResult)) throw valuesResult.error;
      // 値の無い軸は外す。0 点で描くと 47 位と見分けが付かない
      const rank = valuesResult.data.find((v) => v.areaCode === areaCode)?.rank;
      if (rank == null) continue;

      // 順位ベースのスコア: 1位=100, 47位=0 (都道府県47件前提)
      axisValues[axisDef.key] = Math.round(((47 - rank) / 46) * 100);

      resolvedAxes.push({
        key: axisDef.key,
        label: axisDef.label,
        max: 100,
      });
    }

    if (resolvedAxes.length >= MIN_RADAR_AXES) {
      chartData = toRadarChartData(resolvedAxes, [
        {
          label: area.areaName,
          values: axisValues,
        },
      ]);
    }
  } catch (err) {
    logger.error({ error: err }, "RadarChartDashboardのデータ取得に失敗しました");
    fetchErrorMessage = "データの取得に失敗しました";
  }

  if (fetchErrorMessage) {
    return <ChartErrorState title={title} message={fetchErrorMessage} />;
  }

  if (!chartData) {
    return <ChartErrorState title={title} message="データがありません" />;
  }

  return (
    <ChartPanel
      title={title}
      description={description}
      footer={
        <ChartFooter
          source={sourceName ?? undefined}
          sourceLink={sourceLink}
          sourceLinks={common.sourceLinks}
          rankingLink={rankingLink}
        />
      }
    >
      <RadarChartDashboardClient chartData={chartData} />
    </ChartPanel>
  );
};
