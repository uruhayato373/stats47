"use client";

import { resolveSymmetricDomain } from '@stats47/types';
/**
 * d3.jsベースのピラミッドチャートコンポーネント
 * 
 * d3.jsを使用したdiverging stacked bar chartを実装。
 * 男性を左側（負の値）、女性を右側（正の値）に表示します。
 */

import { useEffect, useRef, useState } from "react";
import { formatValueWithPrecision, resolveValuePrecision } from "@stats47/utils";

import type { D3PyramidChartProps } from "../../types/d3";
import { useD3Tooltip } from "../../hooks/useD3Tooltip";
import { useReadableFontSize } from "../../hooks/useReadableFontSize";
import { compactAxisFormat } from "../../constants";
import {
  select,
  rollup,
  sum,
  stack,
  stackOffsetDiverging,
  scaleLinear,
  scaleBand,
  scaleOrdinal,
  axisBottom,
} from "d3";
import {
  computeChartLayout,
  computeFontSize,
  computeMarginsByRatio,
  leftMarginForTickLabels,
  bottomMarginForTickLabels,
  xTickLabelDy,
} from "../../../shared/layout";
import { fitSvgViewBox } from "../../utils/fit-svg-viewbox";



/**
 * d3.jsベースのピラミッドチャート
 */
export function PyramidChart({
  chartData,
  width = 928,
  height = 300,
  marginTop: propsMarginTop,
  marginRight: propsMarginRight,
  marginBottom: propsMarginBottom,
  marginLeft: propsMarginLeft,
  title,
  unit = "人",
  valueFormatter,
}: D3PyramidChartProps) {
  const maleColor = "hsl(221, 83%, 53%)";
  const femaleColor = "hsl(340, 82%, 52%)";
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);
  const { showTooltip, updateTooltipPosition, hideTooltip } = useD3Tooltip();
  const maleTotal = chartData.reduce((total, item) => total + Math.abs(item.male), 0);
  const femaleTotal = chartData.reduce((total, item) => total + Math.abs(item.female), 0);
  const valuePrecision = resolveValuePrecision(
    chartData.flatMap((item) => [Math.abs(item.male), Math.abs(item.female)]),
  );
  const formatAccessibleValue = valueFormatter ?? ((value: number) =>
    formatValueWithPrecision(Math.abs(value), valuePrecision));
  const accessibleLabel = [
    title ? `人口ピラミッド「${title}」` : "人口ピラミッド",
    `年齢階級: ${chartData.map((item) => item.ageGroup).join("、")}`,
    `男性合計: ${formatAccessibleValue(maleTotal)}${unit}`,
    `女性合計: ${formatAccessibleValue(femaleTotal)}${unit}`,
  ].join("。");

  useEffect(() => {
    setIsClient(true);
  }, []);

  const marginsByRatio = computeMarginsByRatio(width, height, {
    top: 20 / 450,     // 0.044
    right: 10 / 928,   // 0.011
    bottom: 0 / 450,   // 0
    left: 10 / 928,    // 0.011
  });

  const layout = computeChartLayout(width, height, {
    marginTop: propsMarginTop ?? marginsByRatio.marginTop,
    marginRight: propsMarginRight ?? marginsByRatio.marginRight,
    marginBottom: propsMarginBottom ?? marginsByRatio.marginBottom,
    marginLeft: propsMarginLeft ?? marginsByRatio.marginLeft,
  });

  const { innerWidth, innerHeight, marginTop, marginLeft, marginRight, marginBottom } = layout;
  // 縮小表示でも画面上で読める文字サイズ (viewBox 単位)
  const baseFontSize = useReadableFontSize(containerRef, width, computeFontSize(width, height, 0.033));

  useEffect(() => {
    if (!isClient || !svgRef.current || !chartData || chartData.length === 0) {
      return;
    }

    // SVGをクリア
    select(svgRef.current).selectAll("*").remove();

    // データをd3.js用の形式に変換
    // 男性は既に負の値、女性は既に正の値として渡される
    const data: Array<{ name: string; category: string; value: number }> = [];
    chartData.forEach((d) => {
      data.push(
        { name: d.ageGroup, category: "男性", value: d.male }, // 既に負の値
        { name: d.ageGroup, category: "女性", value: d.female } // 既に正の値
      );
    });

    // カテゴリのバランスを計算（男性を負、女性を正として）
    const signs = new Map([
      ["男性", -1],
      ["女性", +1],
    ]);

    // 各年齢階級のバイアス（負の値の合計）を計算
    const biasMap = rollup(
      data,
      (v) =>
        sum(
          v,
          (d) => d.value * Math.min(0, signs.get(d.category) || 0)
        ),
      (d) => d.name
    );

    // 年齢階級のラベルから最初の数値を抽出してソート（年齢の低い順）
    const extractAgeNumber = (label: string): number => {
      // 「0～4歳」「100歳以上」などの形式から最初の数値を抽出
      const match = label.match(/^(\d+)/);
      if (match) {
        return parseInt(match[1], 10);
      }
      // 「100歳以上」の場合は1000として扱う（最上位に配置）
      if (label.includes("100歳以上")) {
        return 1000;
      }
      return 0;
    };

    // 年齢の高い順（上から下）にソート
    const bias = Array.from(biasMap.entries()).sort(([nameA], [nameB]) => {
      const ageA = extractAgeNumber(nameA);
      const ageB = extractAgeNumber(nameB);
      return ageB - ageA; // 降順にソート
    });

    // スタックを準備（内側から外側へ積み上げ、男性→女性の順）
    // d3.rollupでnameをキーとしてグループ化し、各グループ内でcategoryをキーとしてvalueを集約
    // データは既に正負の値として渡されているので、そのまま使用
    const rollupData = rollup(
      data,
      (data) =>
        rollup(
          data,
          ([d]) => d.value,
          (d) => d.category
        ),
      (d) => d.name
    );

    // InternMapをオブジェクトの配列に変換（d3.stackが期待する形式）
    interface StackDataItem {
      name: string;
      男性: number;
      女性: number;
    }

    const stackData: StackDataItem[] = Array.from(
      rollupData.entries()
    ).map(([name, valueMap]) => {
      const obj: StackDataItem = {
        name,
        男性: valueMap.get("男性") || 0,
        女性: valueMap.get("女性") || 0,
      };
      return obj;
    });

    const series = stack<StackDataItem>()
      .keys(["男性", "女性"])
      .value((d, category) => {
        // データは既に正負の値として渡されているので、そのまま返す
        return d[category as keyof StackDataItem] as number || 0;
      })
      .offset(stackOffsetDiverging)(stackData);

    // スケールを構築（男女対称にするため絶対値の最大でドメインを設定）
    const allValues: number[] = [];
    series.forEach((s) => {
      s.forEach((point) => {
        allValues.push(point[0], point[1]);
      });
    });
    const domain = resolveSymmetricDomain(allValues);
    if (!domain) return;
    // 年齢の区分を左に、人数の目盛りを下に、男女と単位を上に出す (2026-12-12。旧: 軸もラベルも無く、どの段が何歳か読めなかった)
    const ageNames = bias.map(([name]) => name);
    const plotLeft = leftMarginForTickLabels(ageNames, baseFontSize, marginLeft);
    const plotTop = Math.max(marginTop, Math.ceil(baseFontSize * 1.8));
    const plotBottom = height - bottomMarginForTickLabels(baseFontSize, marginBottom);
    const x = scaleLinear()
      .domain(domain)
      .rangeRound([plotLeft, width - marginRight]);

    // y軸のdomainは上から下の順序なので、年齢の高い方が上になるようにそのまま使用
    const y = scaleBand()
      .domain(ageNames)
      .rangeRound([plotTop, plotBottom])
      .padding(0.1);

    const color = scaleOrdinal()
      .domain(["男性", "女性"])
      .range([maleColor, femaleColor]);

    // SVGコンテナを作成
    const svg = select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("class", "w-full h-auto")
      .attr("style", `max-width: 100%; height: auto; font: ${baseFontSize}px sans-serif;`);

    // 各値のrectを追加（ツールチップ付き）
    svg
      .append("g")
      .selectAll("g")
      .data(series)
      .join("g")
      .attr("fill", (d) => color(d.key) as string)
      .selectAll("rect")
      .data((d) => d.map((v) => Object.assign(v, { key: d.key })))
      .join("rect")
      .attr("x", (d) => x(d[0]))
      .attr("y", (d) => {
        const dataObj = d.data as StackDataItem;
        return y(dataObj.name) || 0;
      })
      .attr("width", (d) => x(d[1]) - x(d[0]))
      .attr("height", y.bandwidth())
      .style("cursor", "pointer")
      .on("mouseenter", function (event: MouseEvent, d: any) {
        const dataObj = d.data as StackDataItem;
        const name = dataObj.name;
        const value = dataObj[d.key as keyof StackDataItem] as number || 0;
        const category = d.key;
        showTooltip(event, name, {
          value: Math.abs(value),
          metricTitle: category,
          unit,
        });
      })
      .on("mousemove", function (event: MouseEvent) {
        updateTooltipPosition(event);
      })
      .on("mouseleave", function () {
        hideTooltip();
      });

    const textColor = "hsl(var(--muted-foreground))";
    // 年齢の区分。段が文字より狭いときは、いちばん下 (若い区分) から等間隔に間引く
    const labelStep = Math.max(1, Math.ceil((baseFontSize * 1.2) / y.step()));
    svg
      .append("g")
      .attr("class", "age-labels")
      .selectAll("text")
      .data(ageNames.filter((_, i) => (ageNames.length - 1 - i) % labelStep === 0))
      .join("text")
      .attr("x", plotLeft - 6)
      .attr("y", (name) => (y(name) ?? 0) + y.bandwidth() / 2)
      .attr("text-anchor", "end")
      .attr("dominant-baseline", "middle")
      .attr("font-size", baseFontSize)
      .attr("fill", textColor)
      .text((name) => name);

    // 人数の目盛り (左右とも絶対値)
    svg
      .append("g")
      .attr("transform", `translate(0,${plotBottom})`)
      .call(axisBottom(x).ticks(5).tickFormat((v) => compactAxisFormat(Math.abs(Number(v)))).tickSizeOuter(0))
      .call((g) => g.select(".domain").attr("stroke", "hsl(var(--border))"))
      .call((g) => g.selectAll(".tick line").attr("stroke", "hsl(var(--border))"))
      .call((g) =>
        g.selectAll(".tick text").attr("font-size", baseFontSize).attr("fill", textColor).attr("dy", xTickLabelDy(baseFontSize))
      );

    // 男女の見出しと単位
    const headY = plotTop - baseFontSize * 0.6;
    svg.append("text").attr("x", plotLeft).attr("y", headY).attr("font-size", baseFontSize).attr("fill", maleColor).text("男性");
    svg
      .append("text")
      .attr("x", width - marginRight)
      .attr("y", headY)
      .attr("text-anchor", "end")
      .attr("font-size", baseFontSize)
      .attr("fill", femaleColor)
      .text("女性");
    svg
      .append("text")
      .attr("class", "axis-unit")
      .attr("x", x(0))
      .attr("y", headY)
      .attr("text-anchor", "middle")
      .attr("font-size", baseFontSize)
      .attr("fill", textColor)
      .text(`単位: ${unit}`);

    fitSvgViewBox(svgRef.current, width, height);

    // クリーンアップ関数
    return () => {
      if (svgRef.current) {
        select(svgRef.current).selectAll("*").remove();
      }
    };
  }, [isClient, chartData, width, height, marginTop, marginRight, marginBottom, marginLeft, baseFontSize, showTooltip, updateTooltipPosition, hideTooltip]);

  if (!isClient) {
    return <div>Loading...</div>;
  }

  return (
    <div ref={containerRef} className="w-full">
      <svg
        ref={svgRef}
        className="w-full"
        role="img"
        aria-label={accessibleLabel}
      />
    </div>
  );
}

/** @deprecated Use PyramidChart */
export { PyramidChart as D3PyramidChart };
