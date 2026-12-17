"use client";


import { useMemo } from "react";

import { cn } from "@stats47/components";
import { resolveNationalFigure, type RankingAreaScope, type RankingValue, type RankingValueDisplay } from "@stats47/ranking";

import { PanelGrid } from "@/components/layout/PageShell";

import type { AreaType } from "@/features/area";

import {
  computeRankingHeaderStats,
  resolveRankingPrecision,
} from "../../utils/compute-ranking-header-stats";

import { RankingNationalAverageStat } from "./RankingNationalAverageStat";
import { RankingTopThreeList } from "./RankingTopThreeList";

import type { NationalAveragePoint } from "../../lib/build-national-average-series";
import type { MetricPresentation } from "@stats47/types";

interface RankingHeaderStatsProps {
  metricTitle: string;
  rankingValues: RankingValue[];
  unit: string;
  presentation: MetricPresentation;
  nationalAverageSeries: NationalAveragePoint[];
  areaType: AreaType;
  /** 47 行が県の値か県庁所在市の値か。省略時は都道府県 */
  areaScope?: RankingAreaScope;
  yearName?: string | null;
  className?: string;
  /** ページが決めた表示単位。渡すと単位・倍率・小数桁をこれにそろえる (表・地図と同じ値) */
  valueDisplay?: RankingValueDisplay | null;
}

/**
 * ヘッダー直下の統計ブロック (上位3件+下位3件 / 全国平均+推移)。
 *
 * 右レールの有無で本文カラム幅が変わるため、ビューポートではなくコンテナクエリで
 * 2 カラム化する (.claude/rules/ui-components.md)。
 */
export function RankingHeaderStats({
  metricTitle,
  rankingValues,
  unit,
  presentation,
  nationalAverageSeries,
  areaType,
  areaScope,
  yearName,
  className,
  valueDisplay,
}: RankingHeaderStatsProps) {
  const stats = useMemo(
    () => computeRankingHeaderStats(rankingValues),
    [rankingValues],
  );

  // 桁数は 47 県の観測値から 1 度だけ決め、表・ヘッダー・平均で同じ値を使う。
  // ここを揃えないと 60.42 が表では「60.42」ヘッダーでは「60.4」になる (旧実装の実バグ)
  const dataPrecision = useMemo(
    () =>
      resolveRankingPrecision(
        rankingValues.map((v) => v.value).filter((v): v is number => v !== null),
      ),
    [rankingValues],
  );
  const precision = valueDisplay?.precision ?? dataPrecision;
  const shownUnit = valueDisplay?.unit ?? unit;
  const factor = valueDisplay?.factor ?? 1;

  const nationalFigure = useMemo(
    () => resolveNationalFigure(rankingValues, areaScope?.countNoun),
    [rankingValues, areaScope?.countNoun],
  );

  if (stats.count === 0) return null;

  // 市区町村モードでは全国の基準値を出さない。1,700 超の市区町村の単純平均は
  // 都道府県平均とも全国値とも別の量で、同じラベルで見せると誤読になる。
  // 年が 1 つの指標は推移が無く、枠が平均値と「単年データです」だけになっていたので出さない (2026-11-26 オーナー決定)。
  // 上位・下位の枠が全幅になる
  const showNationalAverage = areaType === "prefecture" && nationalAverageSeries.length > 1;

  return (
    <div className={cn("@container", className)}>
      {/* 2 枚は線の格子で並べ、隣り合う線を共有する (見本の grid gap-px bg-border)。
          本文幅 730px (サイドバー + 右レールあり) でも 2 列にする。@md (768px) では効かなかった。 */}
      <PanelGrid className={cn("grid-cols-1", showNationalAverage && "@min-[40rem]:grid-cols-2")}>
        <RankingTopThreeList stats={stats} unit={shownUnit} precision={precision} factor={factor} presentation={presentation} split={!showNationalAverage} />
        {showNationalAverage && (
          <RankingNationalAverageStat
            metricTitle={metricTitle}
            presentation={presentation}
            figure={nationalFigure}
            unit={shownUnit}
            series={nationalAverageSeries}
            yearName={yearName}
            areaCountNoun={areaScope?.countNoun}
            precision={precision}
            factor={factor}
          />
        )}
      </PanelGrid>
    </div>
  );
}
