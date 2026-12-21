"use client";



import { useMemo } from "react";


import { isPrefectureAreaCode } from "@stats47/area/area-code";
import { DataTable, cn, ChartPanel } from "@stats47/components";
import { hrefFor } from "@stats47/data-configs/content/href";
import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { CAPITAL_CITY_SCOPE, PREFECTURE_SCOPE, type RankingAreaScope, type RankingItem, type RankingValue, type RankingValueDisplay } from "@stats47/ranking";
import { ColumnDef } from "@tanstack/react-table";
import { Table as TableIcon } from "lucide-react";

import Link from "@/components/atoms/SiteLink";
import { ChartEmptyState } from "@/components/charts/ChartState";

import { navSurfaceProps } from "@/lib/analytics/events";

import {
  formatRankingValue,
  resolveRankingPrecision,
} from "../../utils/compute-ranking-header-stats";

import { buildRankingRows, type RankingDataRow } from "./ranking-rows";


import type { StatsSchema } from "@stats47/types";




interface Props {
  /** ランキングデータ */
  rankingValues: (StatsSchema | RankingValue)[];
  /** ランキング項目情報（unit、rankingDirectionなど） */
  rankingItem?: RankingItem;
  /** 47 行が県の値か県庁所在市の値か (列の見出しと表の説明の呼び方) */
  areaScope?: RankingAreaScope;
  /** CSSクラス名 */
  className?: string;
  /** CardHeader右側に表示するアクション要素 */
  headerActions?: React.ReactNode;
  /** カードタイトル（省略時: 都道府県別の表）。地図カードと同じアイコン付きの見出しで描く */
  cardTitle?: string;
  /** カード下部に表示するコンテンツ（出典等） */
  cardFooter?: React.ReactNode;
  /** カードの枠を付けずに表だけを描く (地図と 1 枚の枠に並べるランキングページ用) */
  bare?: boolean;
  /** 県を選んで詳細パネルを開く (ランキングページ用)。渡すと順位のセルがボタンになり、行の押下でも開く */
  onSelectArea?: (areaCode: string) => void;
  /** 詳細パネルで開いている県 (行に地の色を付ける) */
  selectedAreaCode?: string | null;
  /** ページが決めた表示単位。渡すと値の列をこの単位・倍率・小数桁で書く (順位と偏差値は元の値から求める) */
  valueDisplay?: RankingValueDisplay | null;
}

/**
 * 列幅 (px)。合計はランキングページで地図の右に並べる表の列 (RANKING_TABLE_FRAME_WIDTH) に収める。
 * 都道府県が 150px だった頃は合計 410px で、右端の「偏差値」が切れていた (UI-FIX-RANKING-OLD-2YEARS-20261018)。
 * 最も長い県名 (4 文字) は 52px + 左右の余白 16px で、100px に収まる。
 * 見出しには並べ替えのボタンが付くので、これより詰めると見出しが収まらない (2026-10-28 に 44・84・120・60px で
 * 試し、見出しの実寸 68・92・120・80px が列からはみ出した)。
 */
export const RANKING_TABLE_COLUMN_WIDTHS = { rank: 60, areaName: 100, deviationValue: 80 } as const;
/**
 * 値の列は幅を固定せず、残りを受ける (最低 96px。見出しの実寸は 68px、最も長い値と単位でも収まる)。
 * 固定の 120px だと合計 360px が、縦スクロールの帯 (約 12px) を引いた表の幅 348px を超え、右端の「偏差値」が 12px 切れた
 * (2026-12-16 幅 1280px で実測)。帯が出ない環境では残りが 120px になり、見た目は変わらない。
 */
export const RANKING_TABLE_VALUE_MIN_WIDTH = 96;
export const RANKING_TABLE_FRAME_WIDTH = 380;
/** 47 行の枠は縦に収まらず縦スクロールの帯が出る。この分は列に使えない */
export const RANKING_TABLE_SCROLLBAR_WIDTH = 12;

export function RankingDataTable({
  rankingValues,
  rankingItem,
  areaScope = PREFECTURE_SCOPE,
  className,
  headerActions,
  cardTitle = "都道府県別の表",
  cardFooter,
  bare = false,
  onSelectArea,
  selectedAreaCode,
  valueDisplay,
}: Props) {
  // 順位と偏差値を付けた行 (県の詳細パネルと同じ計算)
  const processedData = useMemo(() => buildRankingRows(rankingValues), [rankingValues]);

  // カラム定義
  // 桁数は 47 県の値から 1 度だけ決める。値ごとに整形すると 60.4 と 44 が混ざり、
  // ヘッダー (formatRankingValue) とも食い違う (旧実装で実際に起きていた)
  const dataPrecision = useMemo(
    () =>
      resolveRankingPrecision(
        processedData.map((d) => d.value).filter((v): v is number => v !== null),
      ),
    [processedData],
  );
  const precision = valueDisplay?.precision ?? dataPrecision;
  const isCapitalCityScope = areaScope.name === CAPITAL_CITY_SCOPE.name;

  const columns = useMemo<ColumnDef<RankingDataRow>[]>(
    () => [
      {
        accessorKey: "rank",
        header: "順位",
        meta: { width: `${RANKING_TABLE_COLUMN_WIDTHS.rank}px` },
        cell: ({ row }) => {
          const { areaCode, areaName } = row.original;
          if (onSelectArea && isPrefectureAreaCode(areaCode)) {
            return (
              <button
                type="button"
                className="min-h-9 w-full text-center font-medium underline decoration-dotted underline-offset-4 hover:text-primary"
                aria-label={`${areaName}の詳細を開く`}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectArea(areaCode);
                }}
              >
                {row.getValue("rank")}
              </button>
            );
          }
          return <div className="text-center font-medium">{row.getValue("rank")}</div>;
        },
      },
      {
        accessorKey: "areaName",
        header: areaScope.name,
        meta: { width: `${RANKING_TABLE_COLUMN_WIDTHS.areaName}px` },
        cell: ({ row }) => {
          const { areaCode, areaName } = row.original;
          // 県庁所在市の値の行は名前が「福島市」で、県のページへ飛ばすと名前と行き先が食い違う。
          // 名前は順位と同じく詳細パネルを開き、県全体へはパネルの「〇〇県のデータブック」から行く (KAKEI-AREA-LABEL-01)
          if (isCapitalCityScope && isPrefectureAreaCode(areaCode)) {
            if (!onSelectArea) return <div className="font-medium">{areaName}</div>;
            return (
              <button
                type="button"
                className="min-h-9 text-left font-medium underline decoration-dotted underline-offset-4 hover:text-primary"
                aria-label={`${areaName}の詳細を開く`}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectArea(areaCode);
                }}
              >
                {areaName}
              </button>
            );
          }
          if (isPrefectureAreaCode(areaCode)) {
            return (
              <Link
                {...navSurfaceProps("ranking_table")}
                href={hrefFor("area", { areaCode })}
                className="font-medium hover:underline hover:text-primary"
                prefetch={false}
                // 県のページへの移動を優先し、行の押下 (詳細パネル) を起こさない
                onClick={(event) => event.stopPropagation()}
              >
                {areaName}
              </Link>
            );
          }
          return <div className="font-medium">{areaName}</div>;
        },
      },
      {
        accessorKey: "value",
        header: () => <div className="text-right">値</div>,
        meta: { minWidth: `${RANKING_TABLE_VALUE_MIN_WIDTH}px` },
        cell: ({ row }) => {
          const unit = valueDisplay?.unit ?? formatUnitForDisplay(rankingItem?.unit || processedData[0]?.unit || "");
          return (
            <div className="text-right tabular-nums whitespace-nowrap">
              {formatRankingValue(row.getValue<number>("value"), precision, valueDisplay?.factor)}
              {unit && (
                <span className="text-xs text-muted-foreground ml-1">{formatUnitForDisplay(unit)}</span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "deviationValue",
        header: "偏差値",
        meta: { width: `${RANKING_TABLE_COLUMN_WIDTHS.deviationValue}px` },
        cell: ({ row }) => {
          const val = row.getValue<number | null>("deviationValue");
          return (
            <div className="text-right tabular-nums text-muted-foreground">
              {val === null ? "-" : val.toFixed(1)}
            </div>
          );
        },
      },
    ],
    [rankingItem, processedData, precision, onSelectArea, valueDisplay, areaScope.name, isCapitalCityScope]
  );

  if (!rankingValues || processedData.length === 0) {
    const empty = <ChartEmptyState message="データがありません" height={128} />;
    if (bare) return <div className={cn("w-full", className)}>{empty}</div>;
    return <ChartPanel className={cn("w-full", className)}>{empty}</ChartPanel>;
  }

  const table = (
      <DataTable
        columns={columns}
        data={processedData}
        showIndex={false}
        // 47 県を全部サーバーの HTML に描き、見た目は今までの 10 行 + ページ送りの高さ (約 430px) の枠の中でスクロールさせる。
        // 10 行ずつのページ送りでは、検索エンジンが読む HTML に 11 位以下の県が無かった (2026-12-12)
        maxRows={processedData.length}
        showPagination={false}
        enableSorting={true}
        showRowCount={false}
        className="h-full flex flex-col max-[360px]:[&_td]:px-1 max-[360px]:[&_th]:px-1 max-[360px]:[&_th_button]:gap-0! max-[360px]:[&_th_button_svg]:ml-1! [&_[data-slot=table-container]]:max-h-[430px] [&_[data-slot=table-container]]:overflow-y-auto"
        getRowId={(row) => row.areaCode}
        onRowClick={
          onSelectArea
            ? (row) => {
                if (isPrefectureAreaCode(row.areaCode)) onSelectArea(row.areaCode);
              }
            : undefined
        }
        rowClassName={
          onSelectArea
            ? (row) =>
                cn(
                  isPrefectureAreaCode(row.areaCode) && "cursor-pointer",
                  row.areaCode === selectedAreaCode && "bg-muted",
                )
            : undefined
        }
        ariaLabel={`${rankingItem?.title ?? "ランキング"}の${areaScope.name}別データ表`}
        caption={`${rankingItem?.title ?? "ランキング"}の${processedData.filter((row) => row.value !== null).length}${areaScope.countNoun}別ランキング表。順位・${areaScope.name}名・値・偏差値の列。`}
      />
  );

  if (bare) return <div className={cn("w-full", className)}>{table}</div>;

  return (
    <ChartPanel
      title={cardTitle}
      icon={<TableIcon />}
      action={headerActions}
      footer={cardFooter}
      className={cn("w-full", className)}
    >
      {table}
    </ChartPanel>
  );
}
