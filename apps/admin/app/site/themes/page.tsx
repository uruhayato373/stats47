import Link from "next/link";

import { DataGrid, PanelCard, StatCard, StatusBadge, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Grid, Stack } from "@/components/layout-primitives";
import { localSiteHref } from "@/lib/local-site";
import { isCandidate, LIFECYCLE_LABEL, type ThemeRowData } from "@/lib/theme-board";
import { themeBoard } from "@/lib/server/theme-board";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "テーマ — stats47 admin" };

const LINK = "font-medium underline-offset-4 hover:underline";
const UNKNOWN_LIFECYCLE = "unknown";

const THEME_COLUMNS: GridColumn[] = [
  { id: "title", header: "テーマ", sortable: true },
  { id: "lifecycle", header: "運用段階", sortable: true, nowrap: true },
  { id: "clicks", header: "クリック (28 日)", numeric: true, sortable: true },
  { id: "impressions", header: "表示回数 (28 日)", numeric: true, sortable: true },
  { id: "quality", header: "データ品質", sortable: true, nowrap: true },
  { id: "errors", header: "監査エラー", numeric: true, sortable: true },
  { id: "warns", header: "監査警告", numeric: true, sortable: true },
];

const QUALITY_LABEL: Record<string, string> = { ok: "良好", gaps: "欠測あり", unknown: "未判定" };
const lifecycleLabel = (v: string | null) => (v === null ? "—" : (LIFECYCLE_LABEL[v] ?? v));

function toThemeRow(r: ThemeRowData): GridRow {
  const lifecycle = lifecycleLabel(r.lifecycle);
  const quality = r.dataQuality === null ? null : (QUALITY_LABEL[r.dataQuality] ?? r.dataQuality);
  return {
    id: r.key,
    facet: r.lifecycle ?? UNKNOWN_LIFECYCLE,
    search: `${r.title} ${r.key}`,
    sort: [r.title, lifecycle, r.clicks, r.impressions, quality, r.audit?.errorCount ?? null, r.audit?.warnCount ?? null],
    cells: [
      // テーマは公開サイトのページ。管理画面に /themes は無いので、ローカルの公開サイトで開く
      <a key="title" className={LINK} href={localSiteHref(r.href)} target="_blank" rel="noreferrer">
        {r.title}
      </a>,
      r.lifecycle === null ? (
        "—"
      ) : (
        <StatusBadge key="lifecycle" tone={isCandidate(r.lifecycle) ? "warn" : r.lifecycle === "keep" ? "good" : "info"}>
          {lifecycle}
        </StatusBadge>
      ),
      r.clicks ?? "—",
      r.impressions ?? "—",
      quality === null ? (
        "—"
      ) : (
        <StatusBadge key="quality" tone={r.dataQuality === "ok" ? "good" : "warn"}>
          {quality}
        </StatusBadge>
      ),
      r.audit?.errorCount ?? "—",
      r.audit?.warnCount ?? "—",
    ],
  };
}

/** テーマの管理 (型 B)。どのテーマがどの運用段階にあり、どれだけ検索に出て、データとカタログに問題がないか */
export default function ThemesPage() {
  const board = themeBoard();
  if (hasError(board)) {
    return (
      <>
        <PageHeading title="テーマ" source="ページ索引 + テーマポートフォリオ + カタログ監査" />
        <ErrorNote error={board.error} />
      </>
    );
  }
  const { summary } = board;
  const lifecycles = [...new Set(board.rows.map((r) => r.lifecycle ?? UNKNOWN_LIFECYCLE))];
  return (
    <>
      <PageHeading title="テーマ" source="ページ索引 + テーマポートフォリオ + カタログ監査">
        <p className="m-0 text-sm text-muted-foreground">どのテーマがどの運用段階にあり、検索に出て、データとカタログに問題はないか。</p>
      </PageHeading>
      <Stack>
        <Grid min="sm">
          <StatCard label="テーマ" value={summary.total} sub={`直近 28 日にクリックがあったのは ${summary.withClicks} 件`} />
          <StatCard label="現状維持" value={summary.keep} />
          <StatCard label="改善中" value={summary.improve} />
          <StatCard label="統合・分割などの候補" value={summary.candidates} sub="人の判断を待つ" />
        </Grid>
        <PanelCard title="テーマの一覧" description={`検索の実績は全ルート込みの直近 28 日${board.gscWeek ? ` (${board.gscWeek} まで)` : ""}。`}>
          <DataGrid
            columns={THEME_COLUMNS}
            rows={board.rows.map(toThemeRow)}
            searchPlaceholder="テーマを検索…"
            facets={lifecycles.map((v) => ({ value: v, label: v === UNKNOWN_LIFECYCLE ? "未判定" : lifecycleLabel(v) }))}
          />
        </PanelCard>
        <p className="m-0 text-sm text-muted-foreground">
          カタログ全体の監査はエラー {board.auditTotals.errors} 件・警告 {board.auditTotals.warns} 件。内訳は{" "}
          <Link className="underline underline-offset-4" href="/data/catalog-audit">
            カタログ監査
          </Link>
          、テーマで指標を選ぶ基準は{" "}
          <Link className="underline underline-offset-4" href="/data/theme-viewpoints">
            指標を選ぶ視点
          </Link>
          で見る。
        </p>
      </Stack>
    </>
  );
}
