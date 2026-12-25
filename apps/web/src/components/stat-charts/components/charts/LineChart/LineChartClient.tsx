"use client";

import React from "react";

import dynamic from "next/dynamic";

import { ChartLegend } from "@stats47/components";
import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { formatValueWithPrecision, resolveValuePrecision } from "@stats47/utils";

import { ChartLoading } from "@/components/charts/ChartState";

import type { LineChartData } from "../../../types/visualization";
import type { TimeSeriesDataNode } from "@stats47/visualization/d3";

const D3LineChart = dynamic(
  () => import("@stats47/visualization/d3").then((mod) => mod.D3LineChart),
  { ssr: false, loading: () => <ChartLoading viewBox={[800, 280]} /> }
);

interface LineChartClientProps {
  chartData: LineChartData;
  xTickValues?: string[];
  yDomain?: [number, number];
  rightYDomain?: [number, number];
  showLatestValues?: boolean;
  /** 凡例を出さない (系列の名前と色を呼び出し側が別に示しているとき。テーマの数値タイルの色の印など) */
  hideLegend?: boolean;
  /** SVG の高さ (既定 250) */
  height?: number;
}

export const LineChartClient: React.FC<LineChartClientProps> = ({
  chartData,
  xTickValues,
  yDomain,
  rightYDomain,
  showLatestValues,
  hideLegend = false,
  height = 250,
}) => {
  const { xAxisKey, data, lines, unit, rightUnit } = chartData;
  const categoryKey = xAxisKey;
  const showLegend = !hideLegend && lines.length > 1;
  const valueKey = lines.length === 1 ? lines[0]?.dataKey : undefined;
  const onlyRight = lines.length > 0 && lines.every(line => line.yAxis === 'right');
  const series = onlyRight ? lines.map(line => ({...line, yAxis: 'left' as const})) : lines;
  // 軸・ツールチップ・読み上げの単位も、同じページの表やカードと同じ書き方にする (「％」と「%」の混在。2026-12-17)
  const primaryUnit = formatUnitForDisplay(onlyRight ? rightUnit : unit) || undefined;
  const primaryDomain = onlyRight ? rightYDomain : yDomain;

  const hasRightSeries = series.some((line) => line.yAxis === "right");

  const precisionByAxis = Object.fromEntries(
    (["left", "right"] as const).map(axis => [axis, resolveValuePrecision(
      data.flatMap(row => lines.filter(line => (line.yAxis ?? "left") === axis)
        .map(line => typeof row[line.dataKey] === "number" ? row[line.dataKey] as number : NaN))
    )])
  ) as Record<"left" | "right", number>;

  const latest = data.length > 0 ? data[data.length - 1] : null;
  const latestLabel = latest ? (latest.label as string) ?? String(latest[categoryKey]) : "";

  return (
    <div>
      <D3LineChart
        data={data as TimeSeriesDataNode[]}
        categoryKey={categoryKey}
        xTickValues={xTickValues}
        valueKey={valueKey}
        series={series}
        showLegend={showLegend}
        height={height}
        colors={lines.length === 1 ? lines[0]?.color ? [lines[0].color] : undefined : undefined}
        yDomain={primaryDomain}
        rightYDomain={rightYDomain}
        unit={primaryUnit}
        rightUnit={hasRightSeries ? formatUnitForDisplay(rightUnit) || undefined : undefined}
      />
      {showLatestValues && latest && lines.length > 1 && (
        <div className="mt-3 pt-2 border-t">
          <div className="text-xs text-muted-foreground mb-1.5">{latestLabel}</div>
          {/* 系列ごとの最新の値は共通の凡例 (ChartLegend の一覧) で描く (2026-11-01。旧: 色の点と一覧の手書き) */}
          <ChartLegend
            layout="list"
            items={lines.map((line) => {
              const value = latest[line.dataKey];
              const lineUnit = line.yAxis === "right" ? rightUnit : unit;
              return {
                key: line.dataKey,
                label: line.name,
                color: line.color,
                value: (
                  <span className="tabular-nums font-medium">
                    {typeof value === "number" && Number.isFinite(value) ? formatValueWithPrecision(value, precisionByAxis[line.yAxis ?? "left"]) : "—"}
                    {lineUnit ? <span className="font-normal text-muted-foreground ml-0.5">{formatUnitForDisplay(lineUnit)}</span> : null}
                  </span>
                ),
              };
            })}
          />
        </div>
      )}
    </div>
  );
};
