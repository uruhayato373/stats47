import Link from "next/link";

import { DataGrid, PanelCard, StatCard, StatusBadge, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { NextActions } from "@/components/site/next-actions";
import { ThemeDetail } from "@/components/site/theme-detail";
import { localSiteHref } from "@/lib/local-site";
import { candidatesOf, searchGrowth } from "@/lib/server/search-growth";
import { isCandidate, LIFECYCLE_LABEL, type ThemeRowData } from "@/lib/theme-board";
import { themeBoard } from "@/lib/server/theme-board";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "テーマ — stats47 admin" };

const NEXT_ACTIONS_LIMIT = 20;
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
      // 題名を押すと詳細が開く。公開サイトのページ (管理画面に /themes は無い) へのリンクも詳細の中に置く
      <ThemeDetail key="title" themeKey={r.key} title={r.title} siteHref={localSiteHref(r.href)} detail={r.detail} audit={r.audit} />,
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
  const growth = searchGrowth();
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
        <Section title="次にやること" note={!hasError(growth) && growth.stale ? `候補が古い (${growth.generatedAt.slice(0, 10)} 作成)。週次の取得が止まっていないか確かめる。` : undefined}>
          <p className="m-0 text-sm text-muted-foreground">検索の実績から、手を入れると流入が増えそうなページ。</p>
          {hasError(growth) ? (
            <ErrorNote error={growth.error} />
          ) : (
            <NextActions rows={candidatesOf(growth, "theme", NEXT_ACTIONS_LIMIT)} titles={Object.fromEntries(board.rows.map((r) => [r.key, r.title]))} />
          )}
        </Section>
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
