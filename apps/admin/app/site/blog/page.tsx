import Link from "next/link";

import { DataGrid, DataTable, PanelCard, StatCard, StatusBadge, Cell, Row, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { NextActions } from "@/components/site/next-actions";
import { buildBlogRows, currentMonthJst, monthCount, monthlyTarget, STATUS_LABEL, UNCLASSIFIED_TYPE, type BlogRowData } from "@/lib/blog-board";
import { openFitItems, type FitItem, type FitProposal } from "@/lib/content-coverage";
import { blogBoard } from "@/lib/server/blog-board";
import { typeFitReview } from "@/lib/server/content-coverage";
import { gscPages } from "@/lib/server/gsc-pages";
import { candidatesOf, searchGrowth } from "@/lib/server/search-growth";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "ブログ — stats47 admin" };

const NEXT_ACTIONS_LIMIT = 20;

const FIT_LABEL: Record<FitProposal, string> = { rewrite: "書き直し", merge: "統合", retire: "撤去" };
const FIT_COLUMNS: GridColumn[] = [
  { id: "proposal", header: "案", sortable: true, nowrap: true },
  { id: "title", header: "題名" },
  { id: "signals", header: "根拠" },
  { id: "clicks", header: "クリック", numeric: true, sortable: true },
];

function toFitRow(i: FitItem): GridRow {
  return {
    id: i.id,
    facet: i.proposal,
    search: `${i.title} ${i.id}`,
    sort: [FIT_LABEL[i.proposal], null, null, i.clicks],
    cells: [
      <StatusBadge key="proposal" tone={i.proposal === "retire" ? "bad" : "warn"}>
        {FIT_LABEL[i.proposal]}
      </StatusBadge>,
      i.title,
      i.mergeWith ? `${i.signals.join("・")} (${i.mergeWith.replace("blog:", "")})` : i.signals.join("・"),
      i.clicks,
    ],
  };
}

const ARTICLE_COLUMNS: GridColumn[] = [
  { id: "title", header: "記事", sortable: true },
  { id: "type", header: "型", sortable: true, nowrap: true },
  { id: "status", header: "状態", sortable: true, nowrap: true },
  { id: "publishedAt", header: "公開日", sortable: true, nowrap: true },
  { id: "clicks", header: "クリック", numeric: true, sortable: true },
  { id: "impressions", header: "表示回数", numeric: true, sortable: true },
];

const STATUS_TONE = { published: "good", unpublished: "warn", gone: "bad" } as const;

function toArticleRow(r: BlogRowData, typeTitle: (id: string) => string): GridRow {
  return {
    id: r.slug,
    facet: r.type,
    search: `${r.title} ${r.slug} ${STATUS_LABEL[r.status]}`,
    sort: [r.title ?? r.slug, typeTitle(r.type), STATUS_LABEL[r.status], r.publishedAt, r.traffic?.clicks ?? null, r.traffic?.impressions ?? null],
    cells: [
      r.title ?? r.slug,
      typeTitle(r.type),
      <StatusBadge key="status" tone={STATUS_TONE[r.status]}>
        {STATUS_LABEL[r.status]}
      </StatusBadge>,
      r.publishedAt ?? "—",
      r.traffic?.clicks ?? "—",
      r.traffic?.impressions ?? "—",
    ],
  };
}

/** ブログ記事の管理 (型 B)。今どれだけ公開され、何が待っていて、どの記事に手を入れるか。?type=<型の id> でその型だけに絞る */
export default async function BlogPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type: typeParam } = await searchParams;
  const board = blogBoard();
  const gsc = gscPages();
  const review = typeFitReview();
  const growth = searchGrowth();

  if (hasError(board)) {
    return (
      <>
        <PageHeading title="ブログ" source="記事台帳 + 待ち行列 + 処置の案の台帳" />
        <ErrorNote error={board.error} />
      </>
    );
  }

  const typeTitle = (id: string) => (id === UNCLASSIFIED_TYPE ? "未分類" : (board.types.find((t) => t.id === id)?.title ?? id));
  const byPath = hasError(gsc) ? null : gsc.byPath;
  const allRows = buildBlogRows(board.articles, (slug) => board.typeBySlug.get(slug) ?? null, (slug) => byPath?.get(`/blog/${slug}`));
  const typeIds = [...board.types.map((t) => t.id), UNCLASSIFIED_TYPE];
  // DataGrid は絞り込みの初期値を受け取れないので、型の指定はサーバー側で行を絞って表す
  const only = typeParam && typeIds.includes(typeParam) ? typeParam : null;
  const rows = only ? allRows.filter((r) => r.type === only) : allRows;

  const nextRows = hasError(growth) ? [] : candidatesOf(growth, "blog", NEXT_ACTIONS_LIMIT);

  const published = board.articles.filter((a) => a.status === "published").length;
  const thisMonth = monthCount(board.articles, currentMonthJst());
  const target = monthlyTarget(board.perMonth);

  return (
    <>
      <PageHeading title="ブログ" source="記事台帳 + 待ち行列 + 処置の案の台帳 + GSC">
        <p className="m-0 text-sm text-muted-foreground">どれだけ公開され、何が公開を待ち、どの記事に手を入れるか。</p>
      </PageHeading>
      <Stack>
        <Grid min="sm">
          <StatCard label="公開本数" value={published} />
          <StatCard
            label="今月の公開本数"
            value={thisMonth.count}
            sub={`月の目標 ${target.min}〜${target.max} 本${thisMonth.reliable ? "" : "。同じ公開日の記事が多く、公開した日は台帳から読めない"}`}
          />
          <StatCard label="待ち行列の残り" value={board.queue.pending ?? "—"} />
          <StatCard label="送り箱の下書き" value={board.drafts.length} />
        </Grid>

        <Section title="次にやること" note={!hasError(growth) && growth.stale ? `候補が古い (${growth.generatedAt.slice(0, 10)} 作成)。週次の取得が止まっていないか確かめる。` : undefined}>
          <p className="m-0 text-sm text-muted-foreground">検索の実績から、手を入れると流入が増えそうなページ。</p>
          {hasError(growth) ? (
            <ErrorNote error={growth.error} />
          ) : (
            <NextActions
              rows={nextRows}
              titles={Object.fromEntries(board.articles.map((a) => [a.slug, a.title]))}
              extra={{ label: "型", values: Object.fromEntries(nextRows.map((r) => [r.key, typeTitle(board.typeBySlug.get(r.key) ?? UNCLASSIFIED_TYPE)])) }}
            />
          )}
        </Section>

        <PanelCard title="待ち行列" description="次に書く題材の上位。優先度の高い順。">
          <DataTable columns={["題材", "型", "レーン"]}>
            {board.queue.top.map((e) => (
              <Row key={e.label}>
                <Cell>{e.label}</Cell>
                <Cell nowrap>{e.archetype}</Cell>
                <Cell nowrap>{e.lane}</Cell>
              </Row>
            ))}
          </DataTable>
        </PanelCard>

        <PanelCard title="処置の案" description="型に合っていない記事。処置は人が決めて台帳の decisions に書く。">
          {hasError(review) ? (
            <ErrorNote error={review.error} />
          ) : (
            <DataGrid
              columns={FIT_COLUMNS}
              rows={openFitItems(review).map(toFitRow)}
              searchPlaceholder="題名を検索…"
              facets={(Object.keys(FIT_LABEL) as FitProposal[]).map((p) => ({ value: p, label: FIT_LABEL[p] }))}
            />
          )}
        </PanelCard>

        <PanelCard title="送り箱の下書き" description="公開を待つ原稿。公開すると送り箱から消える。">
          <DataTable columns={["slug", "型"]}>
            {board.drafts.map((d) => (
              <Row key={d.slug}>
                <Cell>{d.slug}</Cell>
                <Cell nowrap>{typeTitle(d.type ?? UNCLASSIFIED_TYPE)}</Cell>
              </Row>
            ))}
          </DataTable>
        </PanelCard>

        <PanelCard
          title="記事の一覧"
          description={
            <>
              直近 28 日の GSC。{only ? <>{typeTitle(only)}だけを表示中。<Link className="underline underline-offset-4" href="/site/blog">すべての型を見る</Link></> : null}
            </>
          }
        >
          {hasError(gsc) ? <ErrorNote error={gsc.error} /> : null}
          <DataGrid
            columns={ARTICLE_COLUMNS}
            rows={rows.map((r) => toArticleRow(r, typeTitle))}
            searchPlaceholder="題名・slug を検索…"
            facets={typeIds.map((id) => ({ value: id, label: typeTitle(id) }))}
          />
        </PanelCard>
      </Stack>
    </>
  );
}
