import Link from "next/link";
import { SITE } from "@stats47/types";
import { resolvePageContext } from "../../../../web/src/lib/analytics/page-context";
import { browserPages, PAGE_TEMPLATES } from "@stats47/ops/page-quality/templates";
import { buttonVariants, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@stats47/components";
import { DataGrid, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, Freshness } from "@/components/ops/primitives";
import { readUiQueue, statuses } from "@/lib/server/page-audit";
import { hasError } from "@/lib/server/state-io";

const reasons: Record<string, string> = {
  visual: "画面レビュー",
  broken_images: "画像切れ",
  degraded_images: "画像の劣化",
  empty_headings: "空の見出し",
  duplicate_data_source_sections: "出典の重複",
  external_links_same_tab: "外部リンクの開き方",
  clipped_text: "文字切れ",
  overlapping_tap_targets: "タップ領域の重なり",
  chart_text_issues: "グラフ内の文字",
  line_grid_issues: "区切り線",
  blog_svg_text_issues: "記事の図表内の文字",
  a11y_violations: "アクセシビリティ",
  responsive_layout_issues: "幅による崩れ",
  internal_jargon_terms: "内部用語",
  unit_symbol_mixing: "単位の混在",
  abnormal_value_strings: "異常値",
  same_shop_ad_duplicates: "同じ店の広告重複",
  title_changed: "タイトル変化",
  small_text_count: "小さい文字",
  mobile_page_height: "スマホの縦長表示",
};

const samples = new Map(browserPages().map((page) => [page.key, page.url]));
const labels = new Map<string, string>(PAGE_TEMPLATES.map((t) => [t.key, t.label]));
const layouts: Record<string, string> = {
  home: "home",
  ranking: "ranking",
  theme: "theme",
  "blog-article": "blog",
  category: "category",
  survey: "survey",
  "prefecture-detail": "area",
  municipality: "city",
};

export function Findings({ status, reason }: { status?: string; reason?: string }) {
  const queue = readUiQueue();
  if (hasError(queue)) return <ErrorNote error={queue.error} />;
  const current = status && Object.hasOwn(statuses, status) ? status : "pending";
  const byStatus = queue.rows.filter((row) => row.status === current);
  const counts = new Map<string, number>();
  for (const row of byStatus) counts.set(row.reason, (counts.get(row.reason) ?? 0) + 1);
  const selected = reason && counts.has(reason) ? reason : null;
  const rows = selected ? byStatus.filter((row) => row.reason === selected) : byStatus;

  return (
    <>
      <Section
        title="週次の指摘"
        count={queue.rows.length}
        note="画面レビューはページの種類ごとに複数の指摘を束ねています。非検出には修正を確認できない記録も含まれます。"
      >
        <div className="flex flex-wrap items-center gap-2 text-sm">
          監査日 <Freshness iso={queue.auditAt} />
        </div>
        <Grid min="sm">
          {Object.entries(statuses).map(([id, label]) => {
            const count = queue.counts.get(id) ?? 0;
            if (!count && id === "unknown" && current !== id) return null;
            return (
              <Link
                key={id}
                href={`/site/page-audit?status=${id}`}
                aria-current={current === id ? "true" : undefined}
                className="hover:bg-muted aria-current:bg-muted"
              >
                <StatCard
                  label={label}
                  value={count}
                  tone={id === "pending" && count ? "warn" : "neutral"}
                  sub={current === id ? "表示中" : undefined}
                />
              </Link>
            );
          })}
        </Grid>
      </Section>
      <Section title={statuses[current as keyof typeof statuses]} count={rows.length}>
        <div className="flex flex-wrap gap-2">
          {[[null, byStatus.length] as const, ...[...counts].sort((a, b) => b[1] - a[1])].map(([key, count]) => (
            <Link
              key={key ?? "all"}
              className={buttonVariants({ variant: selected === key ? "default" : "outline", size: "sm" })}
              href={`/site/page-audit?status=${current}${key ? `&reason=${encodeURIComponent(key)}` : ""}`}
            >
              {key ? (reasons[key] ?? key) : "すべて"} {count}
            </Link>
          ))}
        </div>
        <DataGrid
          key={`${current}-${selected}`}
          columns={[
            { id: "page", header: "対象画面", sortable: true },
            { id: "metric", header: "指摘", sortable: true },
            { id: "detail", header: "観測内容・対応" },
            { id: "date", header: "最終検出", sortable: true, nowrap: true },
          ]}
          rows={rows.map((f) => {
            const base = f.template.split("--")[0];
            const label = labels.get(base) ?? base;
            const url = f.url ?? samples.get(f.template);
            const href = url?.startsWith("/") ? `${SITE.origin}${url}` : url;
            const group = href?.startsWith(`${SITE.origin}/`)
              ? resolvePageContext(href.slice(SITE.origin.length)).content_group
              : null;
            const metric = reasons[f.reason] ?? f.reason;
            const layout = layouts[base];
            return {
              id: f.key,
              cells: [
                <div key="page" className="flex flex-col gap-1 text-sm">
                  {href?.startsWith(`${SITE.origin}/`) ? (
                    <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                      {label}
                      {!f.url && "（代表例）"}
                      <span className="block break-all text-xs">{href.slice(SITE.origin.length)}</span>
                    </a>
                  ) : (
                    f.template
                  )}
                  {group && (
                    <Link className="underline" href={`/site/page-audit?tab=impact&group=${group}`}>
                      同種画面の操作
                    </Link>
                  )}
                  {layout && (
                    <Link className="underline" href={`/site/layout-review?page=${layout}`}>
                      配置見本
                    </Link>
                  )}
                </div>,
                <div key="metric" className="flex flex-col items-start gap-1">
                  {metric}
                  <StatusBadge tone={["high", "error"].includes(f.severity) ? "bad" : "neutral"}>{f.severity}</StatusBadge>
                </div>,
                <div key="detail" className="flex flex-col gap-1 whitespace-pre-line wrap-anywhere text-sm">
                  {f.detail.length > 120 ? (
                    <Collapsible>
                      <CollapsibleTrigger className="cursor-pointer text-left underline underline-offset-4">
                        {f.detail.slice(0, 80)}…（全文を開閉）
                      </CollapsibleTrigger>
                      <CollapsibleContent>{f.detail}</CollapsibleContent>
                    </Collapsible>
                  ) : (
                    f.detail
                  )}
                  {f.note && <span className="text-muted-foreground">{f.note}</span>}
                  {f.card && (
                    <Link className="underline" href={`/plan/backlog?id=${encodeURIComponent(f.card)}`}>
                      担当カードを確認
                    </Link>
                  )}
                </div>,
                f.last_seen,
              ],
              sort: [f.template, metric, null, f.last_seen],
              search: [label, f.template, href, f.card, f.detail, metric, f.note].join(" "),
            };
          })}
          searchPlaceholder="画面・URL・指摘内容から検索"
        />
      </Section>
    </>
  );
}
