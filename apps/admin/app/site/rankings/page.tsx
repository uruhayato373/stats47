import Link from "next/link";

import { DataGrid, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { hasError } from "@/lib/server/state-io";
import type { MetricRow } from "@/lib/reference-metrics";
import { metricRows } from "@/lib/server/reference-metrics";

export const dynamic = "force-dynamic";
export const metadata = { title: "ランキング — stats47 admin" };

const LINK = "font-medium underline-offset-4 hover:underline";

const METRIC_COLUMNS: GridColumn[] = [
  { id: "title", header: "ランキング", sortable: true },
  { id: "municipality", header: "市区町村", sortable: true, nowrap: true },
  { id: "blogs", header: "記事", numeric: true, sortable: true },
  { id: "notes", header: "note", numeric: true, sortable: true },
  { id: "posts", header: "SNS", numeric: true, sortable: true },
];

function toMetricRow(r: MetricRow): GridRow {
  return {
    id: r.key,
    facet: r.blogs + r.notes + r.posts > 0 ? "wired" : "none",
    search: `${r.title} ${r.key}`,
    sort: [r.title, r.hasMunicipality ? 1 : 0, r.blogs, r.notes, r.posts],
    cells: [
      <Link key="title" className={LINK} href={`/site/rankings/${encodeURIComponent(r.key)}`}>
        {r.title}
      </Link>,
      r.hasMunicipality ? "あり" : "—",
      r.blogs,
      r.notes,
      r.posts,
    ],
  };
}

/** ランキングの一覧 (型 B)。指標ごとに、つながる記事・note・SNS の数を並べる。中身は指標の詳細で見る */
export default function RankingsPage() {
  const rows = metricRows();
  return (
    <>
      <PageHeading title="ランキング" source="ページ索引 + external">
        <p className="m-0 text-sm text-muted-foreground">どのランキングが、記事・note・SNS へ展開されているか。</p>
      </PageHeading>
      {hasError(rows) ? <ErrorNote error={rows.error} /> : <DataGrid columns={METRIC_COLUMNS} rows={rows.map(toMetricRow)} searchPlaceholder="指標を検索…" facets={[{ value: "wired", label: "配線あり" }, { value: "none", label: "配線なし" }]} />}
    </>
  );
}
