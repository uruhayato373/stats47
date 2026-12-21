"use client";

import { useMemo } from "react";

import { buildRankingSummary } from "../../utils/build-ranking-summary";

import type { RankingAreaScope, RankingItem, RankingValue } from "@stats47/ranking";


interface RankingAnswerLineProps {
  /** 表示中の指標 (計算方法を反映した後)。単位・桁は表と同じ決め方で出す */
  rankingItem: Pick<RankingItem, "unit" | "valueDisplay">;
  /** 表示中の年の値 */
  rankingValues: readonly RankingValue[];
  areaScope: RankingAreaScope;
  /** 表示中の年 (「2025年」) */
  yearName: string | null;
}

/**
 * 題の直下の 1 行の答え (「2025年 1位 福島市 75.00kg ・ 最下位 …」)。RANKING-FIRST-VIEW-RELEASE-01。
 *
 * スマホ 390×844 では地図が最初の画面を占め、1 位の値は地図の下 (上から 800px 台) にあり Cookie の帯に隠れていた。
 * 上位・下位の 3 件の枠は地図の下に置いたまま (2026-11-26 オーナー決定) にし、ここには年・1 位・最下位と値だけを書く。
 * 文は構造化データ・FAQ と同じ `buildRankingSummary` から作る (同率の並べ方・単位・桁が表と食い違わない)。
 */
export function RankingAnswerLine({ rankingItem, rankingValues, areaScope, yearName }: RankingAnswerLineProps) {
  const summary = useMemo(
    () => buildRankingSummary(rankingItem, rankingValues, areaScope),
    [rankingItem, rankingValues, areaScope],
  );
  if (!summary) return null;

  const { top, bottom } = summary;
  return (
    <p data-ranking-answer className="text-sm leading-6 text-muted-foreground">
      {yearName && <span className="mr-2">{yearName}</span>}
      <span className="whitespace-nowrap">1位</span>{" "}
      <span className="font-medium text-foreground">{top.names}</span>{" "}
      <span className="whitespace-nowrap font-medium tabular-nums text-foreground">{top.valueText}</span>
      {summary.count > 1 && (
        <>
          <span aria-hidden="true"> ・ </span>
          <span className="whitespace-nowrap">最下位</span>{" "}
          <span className="font-medium text-foreground">{bottom.names}</span>{" "}
          <span className="whitespace-nowrap font-medium tabular-nums text-foreground">{bottom.valueText}</span>
        </>
      )}
    </p>
  );
}
