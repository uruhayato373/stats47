"use client";

import React from "react";

import dynamic from "next/dynamic";

import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import {
  compactAxisFormat,
  type ChartDataNode,
} from "@stats47/visualization/d3";

import { ChartLoading } from "@/components/charts/ChartState";

import { CHART_COLORS } from "../../../constants";

import type { BarChartData } from "../../../types/visualization";

const BarChart = dynamic(
  () => import("@stats47/visualization/d3/BarChart").then((mod) => mod.BarChart),
  { ssr: false, loading: () => <ChartLoading viewBox={[800, 330]} /> }
);

interface BarChartClientProps {
  chartData: BarChartData;
  chartType?: "bar" | "stacked-bar" | "grouped";
  xDomain?: [number, number];
  /** SVG の高さ (既定 300)。項目数の多い横棒で縦に伸ばすときに渡す */
  height?: number;
}

export const BarChartClient: React.FC<BarChartClientProps> = ({
  chartData,
  chartType = "stacked-bar",
  xDomain,
  height = 300,
}) => {
  const { categoryKey, data, series, unit } = chartData;
  const indexBy = categoryKey;
  const isMultiSeries = chartType === "stacked-bar" || chartType === "grouped";

  if (isMultiSeries) {
    const keys = series.map((s) => s.dataKey);
    const colors = series.map((s) => s.color);
    return (
      <BarChart
        data={data as ChartDataNode[]}
        keys={keys}
        indexBy={indexBy}
        height={height}
        showLegend
        colors={colors}
        valueFormat={compactAxisFormat}
        unit={formatUnitForDisplay(unit)}
        xDomain={xDomain}
        mode={chartType === "grouped" ? "grouped" : "stacked"}
      />
    );
  }

  const valueKey = series[0]?.dataKey ?? "value";
  return (
    <BarChart
      data={data as ChartDataNode[]}
      valueKey={valueKey}
      indexBy={indexBy}
      height={height}
      colors={
        series[0]?.color ? [series[0].color] : CHART_COLORS
      }
      valueFormat={compactAxisFormat}
      unit={formatUnitForDisplay(unit)}
      xDomain={xDomain}
    />
  );
};
