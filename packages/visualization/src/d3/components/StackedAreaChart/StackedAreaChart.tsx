"use client";

import { resolveChartDomain, stackedNumericValues } from '@stats47/types';

import { ChartLegend, cn } from "@stats47/components";
import {
  select,
  scalePoint,
  stack,
  stackOrderNone,
  stackOffsetDiverging,
  scaleLinear,
  area,
  curveMonotoneX,
  axisBottom,
  axisLeft,
} from "d3";
import type { SeriesPoint } from "d3";
import { useEffect, useRef } from "react";
import {
  axisUnitBaseline,
  bottomMarginForTickLabels,
  computeChartLayout,
  computeFontSize,
  computeMarginsByRatio,
  fitCategoryAxis,
  leftMarginForTickLabels,
  topMarginForAxisUnit,
  xTickLabelDy,
  yTickCount,
} from "../../../shared/layout";
import { CHART_STYLES, compactAxisFormat } from "../../constants";
import { useD3Tooltip } from "../../hooks/useD3Tooltip";
import { useReadableFontSize } from "../../hooks/useReadableFontSize";
import { useChartLegendLead } from "../shared/chart-legend-lead";
import type { D3StackedAreaChartProps, StackedAreaDataNode } from "./types";
import { fitSvgViewBox } from "../../utils/fit-svg-viewbox";

function defaultFormat(value: number): string {
  return value.toLocaleString();
}

/**
 * D3 StackedAreaChart - 積み上げ面グラフ（100% 積み上げ対応）
 *
 * `stack()` + `area()` で描画。
 * `normalize: true` で各カテゴリの合計を 100% に正規化する。
 */
export function StackedAreaChart({
  data,
  categoryKey = "category",
  series,
  normalize = false,
  showLegend = true,
  width = 800,
  height = 500,
  marginTop: propsMarginTop,
  marginRight: propsMarginRight,
  marginBottom: propsMarginBottom,
  marginLeft: propsMarginLeft,
  title,
  unit = "",
  isLoading = false,
  className,
  yAxisFormatter,
  tooltipFormatter = defaultFormat,
  yDomain: yDomainProp,
}: D3StackedAreaChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const { showStackedTooltip, hideTooltip, updateTooltipPosition } = useD3Tooltip();
  const legendLead = useChartLegendLead();

  const marginsByRatio = computeMarginsByRatio(width, height, CHART_STYLES.margin.timeSeries);

  const layout = computeChartLayout(width, height, {
    marginTop: propsMarginTop ?? marginsByRatio.marginTop,
    marginRight: propsMarginRight ?? marginsByRatio.marginRight,
    marginBottom: propsMarginBottom ?? marginsByRatio.marginBottom,
    marginLeft: propsMarginLeft ?? marginsByRatio.marginLeft,
  });

  const { innerHeight, marginLeft, marginRight } = layout;
  // 縮小表示でも画面上で読める文字サイズ (viewBox 単位)。等倍以上なら従来の大きさのまま
  const baseFontSize = useReadableFontSize(
    plotRef,
    width,
    computeFontSize(width, height, CHART_STYLES.font.sizeRatio),
  );
  // 100% 積み上げは目盛りが「50%」と単位を含むので、軸の頭の単位は実数のときだけ出す
  const axisUnit = normalize ? "" : unit;
  // 文字を大きくした分だけ上下の余白を足し、その分 viewBox を縦に伸ばす (プロット領域の高さは変えない)
  const marginTop = axisUnit ? topMarginForAxisUnit(baseFontSize, layout.marginTop) : layout.marginTop;
  const marginBottom = bottomMarginForTickLabels(baseFontSize, layout.marginBottom);
  const drawHeight = height + (marginTop - layout.marginTop) + (marginBottom - layout.marginBottom);
  const legendItems = series.map((s) => ({
    key: s.key,
    label: s.label,
    color: s.color,
    marker: "square" as const,
    opacity: 0.7,
  }));

  const defaultYFormat = normalize
    ? (v: number) => `${Math.round(v)}%`
    : compactAxisFormat;
  const yFormat = yAxisFormatter ?? defaultYFormat;
  const categoryLabels = data
    .map((row) => String(row.label ?? row[categoryKey] ?? ""))
    .filter(Boolean);
  const firstCategory = categoryLabels[0];
  const lastCategory = categoryLabels[categoryLabels.length - 1];
  const accessibleLabel = [
    title ? `積み上げ面グラフ「${title}」` : "積み上げ面グラフ",
    `系列: ${series.map((item) => item.label).join("、")}`,
    firstCategory
      ? `期間: ${firstCategory === lastCategory ? firstCategory : `${firstCategory}から${lastCategory}`}`
      : undefined,
    `単位: ${normalize ? "%" : unit || "未設定"}`,
  ]
    .filter(Boolean)
    .join("。");

  useEffect(() => {
    if (!svgRef.current || !data.length || !series.length) return;

    const svg = select(svgRef.current);
    svg.selectAll("*").remove();

    const keys = series.map((s) => s.key);
    const colorMap = new Map(series.map((s) => [s.key, s.color]));

    // Normalize data if needed
    let processedData: StackedAreaDataNode[];
    if (normalize) {
      processedData = data.map((d) => {
        if (!keys.every(key => typeof d[key] === "number" && Number.isFinite(d[key]))) return { ...d };
        if (keys.some(key => Number(d[key]) < 0)) throw new Error("Normalized composition requires nonnegative values");
        const total = keys.reduce(
          (sum, k) => sum + (Number(d[k]) || 0),
          0
        );
        if (total === 0) return { ...d };
        const normalized: StackedAreaDataNode = {
          ...d,
        };
        for (const k of keys) {
          normalized[k] = ((Number(d[k]) || 0) / total) * 100;
        }
        return normalized;
      });
    } else {
      processedData = data;
    }

    // Stack
    const stackGen = stack<StackedAreaDataNode>()
      .keys(keys)
      .value((d, key) => Number(d[key]) || 0)
      .order(stackOrderNone)
      .offset(stackOffsetDiverging);

    const stackedData = stackGen(processedData);

    // Y scale
    const domain = resolveChartDomain(stackedNumericValues(processedData, keys), normalize ? {mode: 'fixed', min: 0, max: 100} : {mode: 'zero'}, normalize ? undefined : yDomainProp);
    if (!domain) return;
    const y = scaleLinear().domain(domain).range([drawHeight - marginBottom, marginTop]);

    // 縦軸のラベルが左端で切れないよう、目盛りの実際の文字列から左余白を決める
    const yTicks = y.ticks(yTickCount(innerHeight, baseFontSize));
    const axisLeftEdge = leftMarginForTickLabels(
      yTicks.map((v) => yFormat(Number(v))),
      baseFontSize,
      marginLeft,
    );

    // X scale。横軸の目盛りは 5 年ごと。ラベルの幅と位置から、重なる (縮小表示で文字を大きくした)
    // ときは 10 年・20 年と広げ、両端の年ラベルがはみ出すときは描画領域の左右を詰める。
    const catValues = processedData.map((d) => String(d[categoryKey] ?? ""));
    const scaleForRange = (left: number, right: number) => scalePoint().domain(catValues).range([left, right]);
    const { plotLeft, plotRight, tickValues: filteredTicks } = fitCategoryAxis(
      width,
      axisLeftEdge,
      width - marginRight,
      baseFontSize,
      (left, right) => {
        const scale = scaleForRange(left, right);
        return processedData.map((d) => {
          const value = String(d[categoryKey] ?? "");
          return {
            value,
            label: String(d.label ?? value),
            position: scale(value) ?? 0,
            yearCode: (d as Record<string, unknown>).yearCode as string | number | undefined,
          };
        });
      },
      { fallback: "all" },
    );
    const plotWidth = plotRight - plotLeft;
    const x = scaleForRange(plotLeft, plotRight);

    // Area generator
    const areaFn = area<SeriesPoint<StackedAreaDataNode>>()
      .defined((d) => keys.every(key => typeof d.data[key] === "number" && Number.isFinite(d.data[key])))
      .x((d) => x(String(d.data[categoryKey] ?? "")) ?? 0)
      .y0((d) => y(d[0]))
      .y1((d) => y(d[1]))
      .curve(curveMonotoneX);

    // Draw areas. The category overlay below owns the shared value tooltip.
    svg
      .append("g")
      .selectAll("path")
      .data(stackedData)
      .join("path")
      .attr("fill", (d) => colorMap.get(d.key) ?? "#888")
      .attr("fill-opacity", 0.7)
      .attr("d", areaFn)
      .attr("class", "transition-opacity duration-200");

    // Hover guideline
    const hoverLine = svg
      .append("line")
      .attr("y1", marginTop)
      .attr("y2", drawHeight - marginBottom)
      .attr("stroke", "currentColor")
      .attr("stroke-opacity", 0)
      .attr("stroke-width", 1)
      .attr("stroke-dasharray", "4 3")
      .style("pointer-events", "none");

    // Per-category vertical hover for value display
    const overlayWidth = plotWidth / Math.max(1, catValues.length - 1);
    svg
      .append("g")
      .selectAll("rect")
      .data(processedData)
      .join("rect")
      .attr("x", (d) => (x(String(d[categoryKey] ?? "")) ?? 0) - overlayWidth / 2)
      .attr("y", marginTop)
      .attr("width", overlayWidth)
      .attr("height", innerHeight)
      .attr("fill", "transparent")
      .style("cursor", "pointer")
      .on("mouseenter", (event: MouseEvent, d: StackedAreaDataNode) => {
        const xPos = x(String(d[categoryKey] ?? "")) ?? 0;
        hoverLine.attr("x1", xPos).attr("x2", xPos).attr("stroke-opacity", 0.4);
        const categoryLabel =
          (d.label as string) ?? String(d[categoryKey]);
        const total = keys.reduce((sum, k) => sum + (Number(d[k]) || 0), 0);
        const items = series.filter(s => typeof d[s.key] === "number" && Number.isFinite(d[s.key])).map((s) => {
          const val = Number(d[s.key]) || 0;
          const pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0.0";
          return {
            name: s.label,
            value: val,
            color: s.color,
            unit: normalize ? "%" : unit,
            detail: normalize ? undefined : `(${pct}%)`,
          };
        });
        showStackedTooltip(event, categoryLabel, items, {
          formatter: tooltipFormatter,
        });
      })
      .on("mousemove", (event: MouseEvent) => updateTooltipPosition(event))
      .on("mouseleave", () => {
        hoverLine.attr("stroke-opacity", 0);
        hideTooltip();
      });

    // X axis
    const xAxis = axisBottom(x)
      .tickValues(filteredTicks)
      .tickFormat((val) => {
        const row = processedData.find(
          (d) => String(d[categoryKey]) === val
        );
        return (row?.label ?? val) as string;
      })
      .tickSizeOuter(0);
    svg
      .append("g")
      .attr("transform", `translate(0,${drawHeight - marginBottom})`)
      .call(xAxis)
      .call((g) => g.selectAll(".domain").remove())
      .call((g) => g.selectAll(".tick line").remove())
      .call((g) => g.selectAll(".tick text").attr("font-size", baseFontSize).attr("dy", xTickLabelDy(baseFontSize)));

    // Y axis
    const yAxis = axisLeft(y)
      .tickValues(yTicks)
      .tickFormat((v) => yFormat(Number(v)));
    svg
      .append("g")
      .attr("transform", `translate(${plotLeft},0)`)
      .call(yAxis)
      .call((g) => g.selectAll(".domain").remove())
      .call((g) => g.selectAll(".tick line").attr("stroke-opacity", 0).clone()
          .attr("x2", plotWidth)
          .attr("stroke-opacity", CHART_STYLES.grid.strokeOpacity)
          .attr("stroke-dasharray", CHART_STYLES.grid.dashArray)
      )
      .call((g) => g.selectAll(".tick text").attr("font-size", baseFontSize).attr("dx", "-4"));

    // 縦軸の頭の単位 (縦軸の数字だけでは何の量か読めない)
    if (axisUnit) {
      svg
        .append("text")
        .attr("class", "axis-unit")
        .attr("x", plotLeft)
        .attr("y", axisUnitBaseline(marginTop))
        .attr("text-anchor", "start")
        .attr("font-size", baseFontSize)
        .attr("fill", "currentColor")
        .text(axisUnit);
    }

    // 目盛ラベル (例: "1,400.0万") が比率マージンより長いと負の x にはみ出すので viewBox を広げる
    fitSvgViewBox(svgRef.current, width, drawHeight);

    // Legend is rendered as HTML below the SVG
  }, [
    data,
    categoryKey,
    series,
    normalize,
    showLegend,
    width,
    drawHeight,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    baseFontSize,
    innerHeight,
    unit,
    axisUnit,
    yFormat,
    tooltipFormatter,
    showStackedTooltip,
    hideTooltip,
    updateTooltipPosition,
    yDomainProp,
  ]);

  return (
    <div
      className={cn(
        "relative flex flex-col w-full",
        className
      )}
    >
      {title && (
        <h3 className="mb-2 self-start text-lg font-semibold">{title}</h3>
      )}
      {showLegend && series.length > 0 && (
        <ChartLegend items={legendItems} layout="chart-header" lead={legendLead} />
      )}
      <div ref={plotRef} className="relative w-full overflow-hidden">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${drawHeight}`}
          className="h-auto w-full"
          role="img"
          aria-label={accessibleLabel}
        />
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
          </div>
        )}
      </div>
    </div>
  );
}
