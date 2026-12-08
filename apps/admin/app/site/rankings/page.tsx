import Link from "next/link";

import { Cell, DataGrid, DataTable, Row, StatCard, StatusBadge, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { NextActions } from "@/components/site/next-actions";
import { aiLabel, aiPending, UNPUBLISHED_LABEL, UNPUBLISHED_REASONS, type RankingRowData } from "@/lib/ranking-board";
import { rankingBoard } from "@/lib/server/ranking-board";
import { candidatesOf, searchGrowth } from "@/lib/server/search-growth";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "ランキング — stats47 admin" };

const LINK = "font-medium underline-offset-4 hover:underline";
const NEXT_ACTIONS_LIMIT = 20;

const num = (v: number | null) => (v == null ? "—" : v.toLocaleString("ja-JP"));

const METRIC_COLUMNS: GridColumn[] = [
  { id: "title", header: "ランキング", sortable: true },
  { id: "status", header: "公開", sortable: true, nowrap: true },
  { id: "municipality", header: "市区町村", sortable: true, nowrap: true },
  { id: "blogs", header: "記事", numeric: true, sortable: true },
  { id: "notes", header: "note", numeric: true, sortable: true },
  { id: "posts", header: "SNS", numeric: true, sortable: true },
  { id: "clicks", header: "クリック", numeric: true, sortable: true },
  { id: "impressions", header: "表示回数", numeric: true, sortable: true },
  { id: "ai", header: "AI 解説", sortable: true, nowrap: true },
];

function toMetricRow(r: RankingRowData): GridRow {
  const ai = r.ai ? aiLabel(r.ai) : null;
  const status = r.unpublishedReason ? UNPUBLISHED_LABEL[r.unpublishedReason] : "公開";
  return {
    id: r.key,
    facet: r.unpublishedReason ?? "published",
    search: `${r.title} ${r.key}`,
    sort: [r.title, status, r.hasMunicipality ? 1 : 0, r.blogs, r.notes, r.posts, r.traffic?.clicks ?? null, r.traffic?.impressions ?? null, ai],
    cells: [
      <Link key="title" className={LINK} href={`/site/rankings/${encodeURIComponent(r.key)}`}>
        {r.title}
      </Link>,
      <StatusBadge key="status" tone={r.published ? "good" : "warn"}>
        {status}
      </StatusBadge>,
      r.hasMunicipality ? "あり" : "—",
      r.blogs,
      r.notes,
      r.posts,
      r.traffic?.clicks ?? "—",
      r.traffic?.impressions ?? "—",
      r.ai ? (
        <StatusBadge key="ai" tone={aiPending(r.ai) ? "warn" : "good"}>
          {ai}
        </StatusBadge>
      ) : (
        "—"
      ),
    ],
  };
}

/** ランキングの管理 (型 B)。公開・未公開の指標が、どれだけ読まれ、AI 解説が最新で、記事・note・SNS へ展開されているか */
export default function RankingsPage() {
  const board = rankingBoard();
  if (hasError(board)) {
    return (
      <>
        <PageHeading title="ランキング" source="ページ索引 + external + GSC + AI 解説の是正キュー" />
        <ErrorNote error={board.error} />
      </>
    );
  }
  const { summary } = board;
  const growth = searchGrowth();
  return (
    <>
      <PageHeading title="ランキング" source="ページ索引 + external + GSC + AI 解説の是正キュー">
        <p className="m-0 text-sm text-muted-foreground">どのランキングが公開され、読まれ、AI 解説が最新で、記事・note・SNS へ展開されているか。</p>
      </PageHeading>
      <Stack>
        <Grid min="sm">
          <StatCard label="公開の指標" value={summary.published.toLocaleString("ja-JP")} />
          <StatCard
            label="未公開の指標"
            value={summary.unpublished.toLocaleString("ja-JP")}
            sub={UNPUBLISHED_REASONS.filter((reason) => summary.unpublishedByReason[reason] > 0)
              .map((reason) => `${UNPUBLISHED_LABEL[reason]} ${summary.unpublishedByReason[reason].toLocaleString("ja-JP")}`)
              .join("・")}
          />
          <StatCard label="直近 28 日にクリックがあった指標" value={summary.withClicks?.toLocaleString("ja-JP") ?? "—"} />
          <StatCard label="AI 解説の是正待ち" value={summary.aiPending?.toLocaleString("ja-JP") ?? "—"} />
        </Grid>
        {board.gscError ? <ErrorNote error={`GSC: ${board.gscError}`} /> : null}
        {board.aiError ? <ErrorNote error={`AI 解説の是正キュー: ${board.aiError}`} /> : null}
        <Section title="次にやること" note={!hasError(growth) && growth.stale ? `候補が古い (${growth.generatedAt.slice(0, 10)} 作成)。週次の取得が止まっていないか確かめる。` : undefined}>
          <p className="m-0 text-sm text-muted-foreground">検索の実績から、手を入れると流入が増えそうなページ。</p>
          {hasError(growth) ? (
            <ErrorNote error={growth.error} />
          ) : (
            <NextActions rows={candidatesOf(growth, "ranking", NEXT_ACTIONS_LIMIT)} titles={Object.fromEntries(board.rows.map((r) => [r.key, r.title]))} />
          )}
        </Section>
        {board.remediation.length ? (
          <Section title="AI 解説の是正待ち">
            <p className="m-0 text-sm text-muted-foreground">AI 解説の作り直しが要る指標を、検索で表示された回数の多い順に出す。</p>
            <DataTable columns={["指標", "理由", "表示回数", "順位"]}>
              {board.remediation.map((r) => (
                <Row key={r.key}>
                  <Cell>
                    <Link className={LINK} href={`/site/rankings/${encodeURIComponent(r.key)}`}>
                      {r.title}
                    </Link>
                  </Cell>
                  <Cell nowrap>{r.reason}</Cell>
                  <Cell nowrap>{num(r.impressions)}</Cell>
                  <Cell nowrap>{r.position == null ? "—" : r.position.toFixed(1)}</Cell>
                </Row>
              ))}
            </DataTable>
          </Section>
        ) : null}
        <DataGrid
          columns={METRIC_COLUMNS}
          rows={board.rows.map(toMetricRow)}
          searchPlaceholder="指標を検索…"
          facets={[
            { value: "published", label: "公開" },
            ...UNPUBLISHED_REASONS.map((reason) => ({ value: reason, label: UNPUBLISHED_LABEL[reason] })),
          ]}
        />
      </Stack>
    </>
  );
}
