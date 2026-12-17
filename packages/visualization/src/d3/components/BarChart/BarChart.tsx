"use client";

import {
  schemeTableau10,
  scaleBand,
  scaleLinear,
  scaleOrdinal,
  axisTop,
  axisLeft,
  stack,
  stackOffsetDiverging,
  select,
} from "d3";
import { useEffect, useRef } from "react";
import {
  resolveChartDomain,
  numericSeriesValues,
  stackedNumericValues,
} from '@stats47/types';

import { ChartLegend, cn } from "@stats47/components";
import {
  computeChartLayout,
  computeFontSize,
  computeMarginsByRatio,
  leftMarginForTickLabels,
} from "../../../shared/layout";
import { CHART_STYLES } from "../../constants";
import { useD3Tooltip } from "../../hooks/useD3Tooltip";
import { useReadableFontSize } from "../../hooks/useReadableFontSize";
import { useChartLegendLead } from "../shared/chart-legend-lead";
import type { ChartDataNode } from "../../types/base";
import type { BarChartProps } from "./types";
import { fitSvgViewBox } from "../../utils/fit-svg-viewbox";

/**
 * BarChart - 横型の棒グラフ（単一系列 or 積み上げ）
 *
 * @see https://observablehq.com/@d3/horizontal-bar-chart/2（単一系列）
 * @see https://observablehq.com/@d3/stacked-horizontal-bar-chart/2（積み上げ）
 */
export function BarChart({
    data,
    keys,
    valueKey = "value",
    indexBy = "name",
    width = 800,
    height = 500,
    marginTop: propsMarginTop,
    marginRight: propsMarginRight,
    marginBottom: propsMarginBottom,
    marginLeft: propsMarginLeft,
    xLabel,
    yLabel,
    colors = schemeTableau10,
    valueFormat = (d) => d.toLocaleString(),
    unit = "",
    title,
    isLoading = false,
    className,
    showLegend = false,
    xDomain: xDomainProp,
    mode = "stacked",
}: BarChartProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const { showTooltip, hideTooltip, updateTooltipPosition } = useD3Tooltip();
    const legendLead = useChartLegendLead();

    // --- レイアウト計算 ---
    const margins = computeMarginsByRatio(width, height, CHART_STYLES.margin.horizontal);

    // 縮小表示でも画面上で読める文字サイズ (viewBox 単位)
    const baseFontSize = useReadableFontSize(containerRef, width, computeFontSize(width, height, CHART_STYLES.font.sizeRatio));
    const categories = data.map((item) => String(item[indexBy])).filter(Boolean);

    const layout = computeChartLayout(width, height, {
        marginTop: propsMarginTop ?? margins.marginTop,
        marginRight: propsMarginRight ?? margins.marginRight,
        marginBottom: propsMarginBottom ?? margins.marginBottom,
        // 文字を大きくした分だけ、区分名の入る余白を広げる
        marginLeft: propsMarginLeft ?? leftMarginForTickLabels(categories, baseFontSize, margins.marginLeft),
    });

    const { innerWidth, innerHeight, marginTop, marginLeft, marginRight, marginBottom } = layout;
    // 値の目盛りどうしが触れない間隔 (6 文字ぶん)
    const valueTickCount = innerWidth / Math.max(80, baseFontSize * 6);

    const hasKeys = keys && keys.length > 0;
    const legendItems =
        hasKeys && keys
            ? keys.map((key, i) => ({
                key,
                label: key,
                color: (colors[i % colors.length] as string) ?? "#888",
                marker: "square" as const,
            }))
            : [];
    const accessibleLabel = [
        title ? `棒グラフ「${title}」` : "棒グラフ",
        categories.length > 0 ? `項目数: ${categories.length}` : undefined,
        hasKeys && keys ? `系列: ${keys.join("、")}` : undefined,
        `単位: ${unit || "未設定"}`,
    ].filter(Boolean).join("。");

    useEffect(() => {
        if (!svgRef.current || data.length === 0) return;

        const svg = select(svgRef.current);
        svg.selectAll("*").remove();

        const y0 = scaleBand()
            .domain(data.map(d => String(d[indexBy])))
            .range([marginTop, height - marginBottom])
            .padding(0.1);

        const g = svg.append("g");

        if (hasKeys && keys && mode === "grouped") {
            // --- グループ棒グラフ（並列表示）---
            const y1 = scaleBand()
                .domain(keys)
                .range([0, y0.bandwidth()])
                .padding(0.05);

            const domain = resolveChartDomain(numericSeriesValues(data, keys), {mode: "zero"}, xDomainProp);
            if (!domain) return;
            const x = scaleLinear()
                .domain(domain)
                .range([marginLeft, width - marginRight]);
            const color = scaleOrdinal<string>().domain(keys).range(colors);

            const xAxis = axisTop(x)
                .ticks(valueTickCount)
                .tickFormat(d => valueFormat(d as number));
            const yAxis = axisLeft(y0).tickSizeOuter(0);

            g.append("g")
                .selectAll("g")
                .data(data)
                .join("g")
                .attr("transform", d => `translate(0,${y0(String(d[indexBy]))})`)
                .selectAll("rect")
                .data(d => keys.filter(k => typeof d[k] === "number" && Number.isFinite(d[k])).map(k => ({ key: k, value: Number(d[k]), category: String(d[indexBy]) })))
                .join("rect")
                .attr("x", d => Math.min(x(Math.max(domain[0], Math.min(0, domain[1]))), x(Number(d.value))))
                .attr("y", d => y1(d.key)!)
                .attr("width", d => Math.abs(x(d.value) - x(Math.max(domain[0], Math.min(0, domain[1])))))
                .attr("height", y1.bandwidth())
                .attr("fill", d => color(d.key))
                .attr("class", "transition-opacity duration-200 hover:opacity-80")
                .style("cursor", "pointer")
                .on("mouseenter", (event, d) => {
                    showTooltip(event, d.category, {
                        value: d.value,
                        unit,
                        metricTitle: d.key,
                    });
                })
                .on("mousemove", (event) => updateTooltipPosition(event))
                .on("mouseleave", () => hideTooltip());

            g.append("g")
                .attr("transform", `translate(0,${marginTop})`)
                .call(xAxis)
                .call(axis => axis.select(".domain").remove())
                .call(axis => axis.selectAll(".tick text").attr("font-size", baseFontSize))
                .call(axis => axis.append("text")
                    .attr("x", width - marginRight)
                    .attr("y", -10)
                    .attr("fill", "currentColor")
                    .attr("text-anchor", "end")
                    .attr("font-weight", "bold")
                    .attr("font-size", baseFontSize)
                    .text(xLabel || ""));

            g.append("g")
                .attr("transform", `translate(${marginLeft},0)`)
                .call(yAxis)
                .call(axis => axis.select(".domain").remove())
                .call(axis => axis.selectAll(".tick text").attr("font-size", baseFontSize));

        } else if (hasKeys && keys) {
            // --- 積み上げ棒グラフ ---
            const series = stack<ChartDataNode>().keys(keys).value((row, key) => typeof row[key] === "number" && Number.isFinite(row[key]) ? Number(row[key]) : 0).offset(stackOffsetDiverging)(data);
            const domain = resolveChartDomain(stackedNumericValues(data, keys), {mode: "zero"}, xDomainProp);
            if (!domain) return;
            const x = scaleLinear()
                .domain(domain)
                .range([marginLeft, width - marginRight]);
            const color = scaleOrdinal<string>().domain(keys).range(colors);

            const xAxis = axisTop(x)
                .ticks(valueTickCount)
                .tickFormat(d => valueFormat(d as number));
            const yAxis = axisLeft(y0).tickSizeOuter(0);

            g.append("g")
                .selectAll("g")
                .data(series)
                .join("g")
                .attr("fill", d => color(d.key))
                .selectAll("rect")
                .data(d => d.filter(v => typeof v.data[d.key] === "number" && Number.isFinite(v.data[d.key])).map(v => Object.assign(v, { key: d.key })))
                .join("rect")
                .attr("x", d => x(d[0]))
                .attr("y", d => y0(d.data[indexBy] as string)!)
                .attr("width", d => x(d[1]) - x(d[0]))
                .attr("height", y0.bandwidth())
                .attr("class", "transition-opacity duration-200 hover:opacity-80")
                .style("cursor", "pointer")
                .on("mouseenter", (event, d: { data: ChartDataNode; key: string; 0: number; 1: number }) => {
                    showTooltip(event, d.data[indexBy] as string, {
                        value: Number(d.data[d.key]),
                        unit,
                        metricTitle: d.key,
                    });
                })
                .on("mousemove", (event) => updateTooltipPosition(event))
                .on("mouseleave", () => hideTooltip());

            g.append("g")
                .attr("transform", `translate(0,${marginTop})`)
                .call(xAxis)
                .call(axis => axis.select(".domain").remove())
                .call(axis => axis.selectAll(".tick text").attr("font-size", baseFontSize))
                .call(axis => axis.append("text")
                    .attr("x", width - marginRight)
                    .attr("y", -10)
                    .attr("fill", "currentColor")
                    .attr("text-anchor", "end")
                    .attr("font-weight", "bold")
                    .attr("font-size", baseFontSize)
                    .text(xLabel || ""));

            g.append("g")
                .attr("transform", `translate(${marginLeft},0)`)
                .call(yAxis)
                .call(axis => axis.select(".domain").remove())
                .call(axis => axis.selectAll(".tick text").attr("font-size", baseFontSize))
                .call(axis => axis.append("text")
                    .attr("x", -marginLeft)
                    .attr("y", marginTop - 10)
                    .attr("fill", "currentColor")
                    .attr("text-anchor", "start")
                    .attr("font-weight", "bold")
                    .attr("font-size", baseFontSize)
                    .text(yLabel || ""));

            // Legend is rendered as HTML below the SVG
        } else {
            // --- 単一系列の横棒グラフ（Observable Horizontal Bar Chart パターン） ---
            const domain = resolveChartDomain(numericSeriesValues(data, [valueKey]), {mode: "zero"}, xDomainProp);
            if (!domain) return;
            const x = scaleLinear()
                .domain(domain)
                .range([marginLeft, width - marginRight]);
            const barColor = (colors[0] as string) ?? "#888";

            const xAxis = axisTop(x)
                .ticks(valueTickCount)
                .tickFormat(d => valueFormat(d as number));
            const yAxis = axisLeft(y0).tickSizeOuter(0);

            g.append("g")
                .selectAll("rect")
                .data(data.filter(d => typeof d[valueKey] === "number" && Number.isFinite(d[valueKey])))
                .join("rect")
                .attr("x", d => Math.min(x(Math.max(domain[0], Math.min(0, domain[1]))), x(Number(d[valueKey]))))
                .attr("y", d => y0(String(d[indexBy]))!)
                .attr("width", d => Math.abs(x(Number(d[valueKey])) - x(Math.max(domain[0], Math.min(0, domain[1])))))
                .attr("height", y0.bandwidth())
                .attr("fill", barColor)
                .attr("class", "transition-opacity duration-200 hover:opacity-80")
                .style("cursor", "pointer")
                .on("mouseenter", (event, d: ChartDataNode) => {
                    showTooltip(event, String(d[indexBy]), {
                        value: Number(d[valueKey]),
                        unit,
                        metricTitle: "",
                    });
                })
                .on("mousemove", (event) => updateTooltipPosition(event))
                .on("mouseleave", () => hideTooltip());

            g.append("g")
                .attr("transform", `translate(0,${marginTop})`)
                .call(xAxis)
                .call(axis => axis.select(".domain").remove())
                .call(axis => axis.selectAll(".tick text").attr("font-size", baseFontSize))
                .call(axis => axis.append("text")
                    .attr("x", width - marginRight)
                    .attr("y", -10)
                    .attr("fill", "currentColor")
                    .attr("text-anchor", "end")
                    .attr("font-weight", "bold")
                    .attr("font-size", baseFontSize)
                    .text(xLabel || ""));

            g.append("g")
                .attr("transform", `translate(${marginLeft},0)`)
                .call(yAxis)
                .call(axis => axis.select(".domain").remove())
                .call(axis => axis.selectAll(".tick text").attr("font-size", baseFontSize))
                .call(axis => axis.append("text")
                    .attr("x", -marginLeft)
                    .attr("y", marginTop - 10)
                    .attr("fill", "currentColor")
                    .attr("text-anchor", "start")
                    .attr("font-weight", "bold")
                    .attr("font-size", baseFontSize)
                    .text(yLabel || ""));
        }

        // 目盛ラベル・軸タイトルが viewBox 外へはみ出した分だけ viewBox を広げる
        fitSvgViewBox(svgRef.current, width, height);
    }, [data, keys, valueKey, indexBy, width, height, marginTop, marginRight, marginBottom, marginLeft, xLabel, yLabel, colors, valueFormat, unit, showTooltip, hideTooltip, updateTooltipPosition, innerWidth, baseFontSize, valueTickCount, hasKeys, showLegend, xDomainProp, mode]);

    return (
        <div className={cn("relative flex flex-col w-full", className)}>
            {title && <h3 className="text-lg font-semibold mb-4 self-start">{title}</h3>}
            {showLegend && <ChartLegend items={legendItems} layout="chart-header" lead={legendLead} />}
            <div ref={containerRef} className="relative w-full overflow-hidden">
                <svg
                    ref={svgRef}
                    viewBox={`0 0 ${width} ${height}`}
                    className="w-full h-auto"
                    role="img"
                    aria-label={accessibleLabel}
                />
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    </div>
                )}
            </div>
        </div>
    );
}
