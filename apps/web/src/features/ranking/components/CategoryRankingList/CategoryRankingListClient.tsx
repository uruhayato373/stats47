"use client";


import { DataTable } from "@stats47/components";
import { hrefFor } from "@stats47/data-configs/content/href";

import Link from "@/components/atoms/SiteLink";

import { navSurfaceProps, trackUiInteraction, type NavSurface } from "@/lib/analytics/events";

import { CATEGORY_RANKING_TABLE_PAGE_SIZE } from "./page-size";

import type { ColumnDef } from "@tanstack/react-table";

export interface CategoryRankingListItem {
  rankingKey: string;
  areaType: string;
  title: string;
  latestYear: string;
  unit: string;
  topicLabel?: string | null;
  /** 1 位の地域と値 (「鳥取県 71.5%」。家計調査は県庁所在市の名前)。サーバーで rankingTop1Label から作る */
  top1?: string | null;
}

/** モバイルではタイトル+年のみ、md以上で属性・基準・単位を表示 */
/** 一覧の最新年からこの年数より古い年は薄く書き、古さが分かるようにする (UI-FIX-CATEGORY-LANDWEATHER-20261206) */
const STALE_YEAR_GAP = 5;

function leadingYear(value: string | null | undefined): number | null {
  const year = Number.parseInt(value ?? "", 10);
  return Number.isFinite(year) ? year : null;
}

function columnsForSurface(
  surface: Extract<NavSurface, "category_ranking_list" | "survey_ranking">,
  newestYear: number | null,
): ColumnDef<CategoryRankingListItem>[] {
  return [
    {
      accessorKey: "title",
      header: "タイトル",
      cell: ({ row }) => (
        <Link
          {...navSurfaceProps(surface)}
          href={hrefFor("ranking", { rankingKey: row.original.rankingKey })}
          className="hover:text-primary transition-colors font-medium"
        >
          {row.original.title}
        </Link>
      ),
      meta: {
        minWidth: "90px",
        // 題名は長いものがあるので折り返す (1 行のままだと隣の 1 位の列に重なる。2026-11-03)
        wrap: true,
        filterable: true,
        filterPlaceholder: "ランキング名で探す",
      },
    },
    {
      // カテゴリのページの話題の箱 (2026-11-03 に撤去) が出していた 1 位を、一覧の列として残す
      accessorKey: "top1",
      header: "1位",
      cell: ({ getValue }) => getValue<string | null>() ?? "—",
      // 1 位のセルは「北海道 226.9万ha」と単位まで持つので、単位だけの列は置かない。
      // 県名と値の間で折り返せるようにして、375px でも分類の列まで画面に収める (UI-FIX-CATEGORY-LANDWEATHER-20261206)
      meta: { width: "var(--first-width, 100px)", wrap: true },
    },
    {
      accessorKey: "latestYear",
      header: "年",
      cell: ({ getValue }) => {
        const label = getValue<string>();
        const year = leadingYear(label);
        const isStale = newestYear !== null && year !== null && newestYear - year > STALE_YEAR_GAP;
        return isStale
          ? <span className="text-muted-foreground" title={`一覧の最新 (${newestYear}年) より${newestYear - year}年古い`}>{label}</span>
          : label;
      },
      meta: { width: "52px" },
    },
  ];
}

interface CategoryRankingTableProps {
  items: CategoryRankingListItem[];
  /** 大規模な調査ハブでは既存の分類で一覧を探せるようにする。 */
  topicOptions?: Array<{ value: string; label: string }>;
  trackingSurface?: Extract<NavSurface, "category_ranking_list" | "survey_ranking">;
}

export function CategoryRankingTable({ items, topicOptions, trackingSurface = "category_ranking_list" }: CategoryRankingTableProps) {
  const searchable = topicOptions !== undefined;
  const years = items.map((item) => leadingYear(item.latestYear)).filter((year): year is number => year !== null);
  const columns = columnsForSurface(trackingSurface, years.length > 0 ? Math.max(...years) : null);
  const tableColumns: ColumnDef<CategoryRankingListItem>[] = searchable
    ? [
        ...columns,
        {
          accessorKey: "topicLabel",
          header: "分類",
          cell: ({ getValue }) => getValue<string>() || "その他",
          meta: {
            width: "var(--topic-width, 84px)",
            wrap: true,
            filterable: true,
            filterType: "select",
            filterOptions: topicOptions,
          },
        },
      ]
    : columns;
  return (
    <DataTable
      className="max-[368px]:[--topic-width:60px] max-[368px]:[--first-width:80px] max-[368px]:[&_td]:px-1 max-[368px]:[&_th]:px-1 [&_td]:wrap-anywhere [&_th_button]:gap-0! [&_th_button_svg]:ml-1!"
      columns={tableColumns}
      data={items}
      emptyMessage="該当するランキングがありません"
      maxRows={CATEGORY_RANKING_TABLE_PAGE_SIZE}
      onPageButtonClick={() => trackUiInteraction({ action: "page_change", target: "table" })}
      enableFiltering={searchable}
      showIndex={false}
      getRowId={(row) => `${row.rankingKey}-${row.areaType}`}
      ariaLabel="すべてのランキング"
      caption="ランキングのタイトル・1位と値・年の一覧"
    />
  );
}
