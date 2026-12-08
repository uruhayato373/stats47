import { SITE } from "@stats47/types";

import { DataGrid, StatCard, StatusBadge, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Grid, Stack } from "@/components/layout-primitives";
import { MUNICIPALITY_STATUS_LABEL, type MunicipalityRow, type MunicipalityStatus } from "@/lib/municipality-ranking-board";
import { municipalityRankingBoard } from "@/lib/server/municipality-ranking-board";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "市区町村ランキング — stats47 admin" };

const LINK = "font-medium underline-offset-4 hover:underline";
const SOURCE = "ページ索引 + 市区町村の転送の台帳 + 解説の置き場 + GSC";

const COLUMNS: GridColumn[] = [
  { id: "title", header: "ランキング", sortable: true },
  { id: "status", header: "公開", sortable: true, nowrap: true },
  { id: "prefecture", header: "都道府県版", sortable: true, nowrap: true },
  { id: "ai", header: "解説", sortable: true, nowrap: true },
  { id: "clicks", header: "クリック", numeric: true, sortable: true },
  { id: "impressions", header: "表示回数", numeric: true, sortable: true },
];

function toRow(r: MunicipalityRow): GridRow {
  const status = MUNICIPALITY_STATUS_LABEL[r.status];
  return {
    id: r.key,
    facet: r.status,
    search: `${r.title} ${r.key}`,
    sort: [r.title, status, r.hasPrefecture ? 1 : 0, r.hasAiContent ? 1 : 0, r.traffic?.clicks ?? null, r.traffic?.impressions ?? null],
    cells: [
      <a key="title" className={LINK} href={`${SITE.origin}${r.href}`} target="_blank" rel="noreferrer">
        {r.title}
      </a>,
      <StatusBadge key="status" tone={r.status === "published" ? "good" : "warn"}>
        {status}
      </StatusBadge>,
      r.hasPrefecture ? "あり" : "—",
      r.hasAiContent ? "あり" : "—",
      r.traffic?.clicks ?? "—",
      r.traffic?.impressions ?? "—",
    ],
  };
}

/** 市区町村ランキングの管理 (型 B)。どの市区町村ランキングが公開され、読まれ、都道府県版と解説を持つか */
export default function MunicipalityRankingsPage() {
  const board = municipalityRankingBoard();
  if (hasError(board)) {
    return (
      <>
        <PageHeading title="市区町村ランキング" source={SOURCE} />
        <ErrorNote error={board.error} />
      </>
    );
  }
  const { summary } = board;
  return (
    <>
      <PageHeading title="市区町村ランキング" source={SOURCE}>
        <p className="m-0 text-sm text-muted-foreground">どの市区町村ランキングが公開され、読まれ、都道府県版と解説を持つか。</p>
      </PageHeading>
      <Stack>
        <Grid min="sm">
          <StatCard label="公開の指標" value={summary.published.toLocaleString("ja-JP")} sub={`うち都道府県版なし ${summary.municipalityOnly.toLocaleString("ja-JP")}`} />
          <StatCard label="未公開の指標" value={summary.unpublished.toLocaleString("ja-JP")} />
          <StatCard label="直近 28 日にクリックがあった指標" value={summary.withClicks?.toLocaleString("ja-JP") ?? "—"} />
          <StatCard label="解説がある指標" value={summary.withAiContent.toLocaleString("ja-JP")} />
        </Grid>
        {board.gscError ? <ErrorNote error={`GSC: ${board.gscError}`} /> : null}
        <DataGrid
          columns={COLUMNS}
          rows={board.rows.map(toRow)}
          searchPlaceholder="指標を検索…"
          facets={(Object.keys(MUNICIPALITY_STATUS_LABEL) as MunicipalityStatus[]).map((status) => ({ value: status, label: MUNICIPALITY_STATUS_LABEL[status] }))}
        />
      </Stack>
    </>
  );
}
