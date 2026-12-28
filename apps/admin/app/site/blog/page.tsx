import Link from "next/link";
import { buttonVariants } from "@stats47/components";

import { DataGrid, DataTable, PanelCard, StatCard, StatusBadge, Cell, Row, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { CandidateDetail } from "@/components/site/next-actions";
import { buildBlogRows, currentMonthJst, monthCount, monthlyTarget, UNCLASSIFIED_TYPE, type BlogRowData } from "@/lib/blog-board";
import { BLOG_GROUPS, BLOG_GROUP_KEYS, byImpact, judgeArticle, type BlogGroup, type Judged } from "@/lib/blog-workbench";
import { openFitItems } from "@/lib/content-coverage";
import { DECISION_DAYS } from "@/lib/search-decline";
import { blogBoard } from "@/lib/server/blog-board";
import { typeFitReview } from "@/lib/server/content-coverage";
import { gscPages } from "@/lib/server/gsc-pages";
import { pagePortfolio } from "@/lib/server/page-revenue";
import { SITE } from "@/lib/server/project-root";
import { searchDecline, statusLookup } from "@/lib/server/search-decline";
import { searchGrowth } from "@/lib/server/search-growth";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "ブログ — stats47 admin" };

const COLUMNS: GridColumn[] = [
  { id: "title", header: "記事", sortable: true },
  { id: "group", header: "区分", nowrap: true },
  { id: "reason", header: "次にすること・理由" },
  { id: "clicks", header: "クリック", numeric: true, sortable: true },
  { id: "delta", header: "前の28日から", numeric: true, sortable: true },
  { id: "impressions", header: "表示", numeric: true, sortable: true },
  { id: "jp", header: "国内PV", numeric: true, sortable: true },
  { id: "yen", header: "収益（円・7日）", numeric: true, sortable: true },
];

const LINK = "font-medium underline-offset-4 hover:underline";
const num = (v: number | null) => (v == null ? "—" : v.toLocaleString("ja-JP"));

type WorkRow = BlogRowData & Judged & { delta: number | null; impressions: number | null; jp: number | null; yen: number | null; measured: boolean };

/** 区分で絞っているときの区分の列と、収益を読めない起動の収益の列は出さない */
const hiddenIn = (group: BlogGroup | null, showYen: boolean) => new Set([...(group ? ["group"] : []), ...(showYen ? [] : ["yen"])]);

function toWorkRow(r: WorkRow, hidden: ReadonlySet<string>): GridRow {
  const path = `/blog/${r.slug}`;
  const sort = [r.title, null, null, r.traffic?.clicks ?? null, r.delta, r.impressions, r.jp, r.yen];
  const cells = [
    r.candidate ? (
      <CandidateDetail key="title" row={r.candidate} title={r.title} />
    ) : r.measured ? (
      <Link key="title" className={LINK} href={`/site/page-audit?tab=decline&url=${encodeURIComponent(path)}`}>{r.title}</Link>
    ) : (
      <a key="title" className={LINK} href={SITE + path}>{r.title}</a>
    ),
    <StatusBadge key="group" tone={BLOG_GROUPS[r.group].tone}>{BLOG_GROUPS[r.group].label}</StatusBadge>,
    r.reason,
    num(r.traffic?.clicks ?? null),
    r.delta == null ? "—" : r.delta > 0 ? `+${num(r.delta)}` : num(r.delta),
    num(r.impressions),
    num(r.jp),
    num(r.yen),
  ];
  const shown = (_: unknown, i: number) => !hidden.has(COLUMNS[i].id);
  return { id: r.slug, facet: r.type, search: `${r.title} ${r.slug}`, sort: sort.filter(shown), cells: cells.filter(shown) };
}

/** ブログ記事の管理 (型 B)。今どれだけ公開され、何が待っていて、どの記事に手を入れるか。?group=<区分> で表を絞る (既定は直す) */
export default async function BlogPage({ searchParams }: { searchParams: Promise<{ group?: string }> }) {
  const { group: groupParam } = await searchParams;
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
  const decline = searchDecline({ before: null, after: null });
  const lookup = statusLookup();
  const portfolio = hasError(gsc) ? null : await pagePortfolio(gsc.weeks[0]);
  // 区分の根拠が 1 つでも読めなければ、減りや判断済みの記事を誤って「様子見」に入れるので、表を出さない
  const broken = [gsc, review, growth, decline, lookup].find(hasError);
  const typeIds = [...board.types.map((t) => t.id), UNCLASSIFIED_TYPE];

  let work: WorkRow[] = [];
  if (!hasError(gsc) && !hasError(review) && !hasError(growth) && !hasError(decline) && !hasError(lookup)) {
    const live = board.articles.filter((a) => a.status === "published");
    const declineByPath = new Map(decline.rows.map((r) => [r.path, r]));
    const fits = new Map(openFitItems(review).map((i) => [i.id, i]));
    const candidates = Map.groupBy(growth.rows.filter((r) => r.area === "blog"), (r) => r.key);
    const pages = new Map(portfolio && !hasError(portfolio) ? portfolio.rows.map((r) => [r.path, r]) : []);
    work = buildBlogRows(live, (slug) => board.typeBySlug.get(slug) ?? null, (slug) => byPath?.get(`/blog/${slug}`)).map((r) => {
      const path = `/blog/${r.slug}`;
      const d = declineByPath.get(path);
      const page = pages.get(path);
      return {
        ...r,
        ...judgeArticle({ status: lookup(path), decline: d, fit: fits.get(`blog:${r.slug}`), candidates: candidates.get(r.slug) ?? [] }),
        delta: d?.clickDelta ?? null,
        impressions: r.traffic?.impressions ?? null,
        jp: page?.jp ?? null,
        yen: page?.yen ?? null,
        measured: d !== undefined,
      };
    }).sort(byImpact);
  }
  const group = groupParam === "all" ? null : groupParam && Object.hasOwn(BLOG_GROUPS, groupParam) ? (groupParam as BlogGroup) : "fix";
  const rows = group ? work.filter((r) => r.group === group) : work;
  if (group === "grow") rows.sort((a, b) => (b.impressions ?? 0) - (a.impressions ?? 0));
  const showYen = portfolio !== null && !hasError(portfolio) && portfolio.hasRevenue;
  const hidden = hiddenIn(group, showYen);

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

        <Section
          title="記事の整理"
          note={
            broken && hasError(broken) ? undefined : (
              <>
                検索は GSC・全世界・28 日、国内PVは GA4・28 日。公開・更新から {DECISION_DAYS} 日以内の記事は「様子見」に入れる。
                {!hasError(growth) && growth.stale ? `伸ばす候補が古い (${growth.generatedAt.slice(0, 10)} 作成)。週次の取得が止まっていないか確かめる。` : null}
                {showYen ? null : "収益は、この起動ではページ別の記録を読めないので列を出していない。"}
              </>
            )
          }
        >
          {broken && hasError(broken) ? (
            <ErrorNote error={broken.error} />
          ) : (
            <>
              <nav aria-label="記事の区分" className="flex flex-wrap gap-2">
                {BLOG_GROUP_KEYS.map((key) => (
                  <Link key={key} href={`/site/blog?group=${key}`} aria-current={group === key ? "page" : undefined} className={buttonVariants({ variant: group === key ? "default" : "outline", size: "sm" })}>
                    {BLOG_GROUPS[key].label} {work.filter((r) => r.group === key).length.toLocaleString("ja-JP")}
                  </Link>
                ))}
                <Link href="/site/blog?group=all" aria-current={group ? undefined : "page"} className={buttonVariants({ variant: group ? "outline" : "default", size: "sm" })}>
                  すべて {work.length.toLocaleString("ja-JP")}
                </Link>
              </nav>
              <DataGrid
                key={group ?? "all"}
                columns={COLUMNS.filter((c) => !hidden.has(c.id))}
                rows={rows.map((r) => toWorkRow(r, hidden))}
                searchPlaceholder="題名・slug を検索…"
                facets={typeIds.map((id) => ({ value: id, label: typeTitle(id) }))}
              />
            </>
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
      </Stack>
    </>
  );
}
