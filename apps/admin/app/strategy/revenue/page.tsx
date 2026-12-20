import Link from "next/link";
import { Portfolio } from "./portfolio";
import { DecisionNav } from "@/components/home/decisions";
import { measuredNumber as num } from "@stats47/ops/metrics/decision-report.mjs";
import { kpiPeriod } from "@/lib/kpi-period";
import { AdReview } from "./ad-review";
import { ChartColumnIcon, EyeIcon, GaugeIcon, MousePointerClickIcon, ScaleIcon, TrendingUpIcon, WalletIcon } from "lucide-react";

import { Cell, DataGrid, DataTable, PanelCard, Row, StatCard, StatusBadge, TrendChart, type StatTrend } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, PageHeading, Unmeasured } from "@/components/ops/primitives";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@stats47/components";
import { readKpiSummary, readWeeklyRevenue } from "@/lib/server/kpi";
import { revenueSummary } from "@/lib/server/revenue";
import { hasError } from "@/lib/server/state-io";
import { datasetDir, datasetPath } from "../../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "収益 — stats47 admin" };

const YEN = new Intl.NumberFormat("ja-JP");


/** 前週比の Badge。比べる値が無いときは出さない */
function weekTrend(a: number | null, b: number | null): StatTrend | undefined {
  if (a === null || b === null || b === 0) return undefined;
  const pct = ((a - b) / b) * 100;
  return { label: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`, direction: pct > 0 ? "up" : pct < 0 ? "down" : "flat" };
}

/** 収益 (型 A: 概況)。指標カード → 推移チャート → 表の順 (公式 dashboard-01 の並べ方)。 */
export default async function RevenuePage({searchParams}:{searchParams:Promise<Record<string,string>>}) {
  const params=await searchParams;
  const d = revenueSummary();
  const adsense = hasError(d.adsense) ? null : d.adsense;
  const weeks = adsense?.weeks ?? [];
  const latest = weeks[0];
  if (params?.tab === "pages" && latest) {
    const options = weeks.map((w) => w.week).filter((w) => /^\d{4}-W\d{2}$/.test(w));
    const week = options.includes(params.week) ? params.week : latest.week;
    return <Portfolio week={week} weeks={options} params={params}/>;
  }
  const prev = weeks[1];
  const productSales = hasError(d.productSales) ? null : d.productSales;
  // ホームの KGI と同じ週・同じ計算 (KPI ツリーの週)
  const summary = readKpiSummary();
  const weekly = hasError(summary) ? summary : readWeeklyRevenue(summary.week);
  const chronological = [...weeks].reverse().map((w) => ({
    week: String(w.week),
    earnings: num(w.earnings),
    page_views: num(w.page_views),
    rpm: num(w.rpm),
  }));
  const ranges = [
    { label: "全期間", last: chronological.length },
    { label: "直近 12 週", last: 12 },
    { label: "直近 4 週", last: 4 },
  ];

  return (
    <>
      <PageHeading
        title="収益"
        source={`${datasetDir("revenue.authenticated")}/revenue-history.json + ${datasetPath("sales.ledger")} + ${datasetDir("adsense.reports")}/`}
      />

      <DecisionNav />
      <Link className="underline" href="/strategy/revenue?tab=pages">公開ページ別に検索・閲覧・広告収益を比較</Link>
      {hasError(d.adsense) ? (
        <ErrorNote error={d.adsense.error} />
      ) : (
        <>
          <Grid min="sm">
            <StatCard
              label="AdSense 収益"
              icon={<WalletIcon />}
              value={latest && num(latest.earnings) != null ? `¥${YEN.format(Number(latest.earnings))}` : <Unmeasured />}
              trend={weekTrend(num(latest?.earnings), num(prev?.earnings))}
              sub={latest ? kpiPeriod("weekly-revenue","円/週",String(latest.week))+"（推定）" : "未取得"}
            />
            <StatCard label="RPM" icon={<GaugeIcon />} value={latest && num(latest.rpm) != null ? `¥${latest.rpm}` : <Unmeasured />} trend={weekTrend(num(latest?.rpm), num(prev?.rpm))} />
            <StatCard
              label="PV"
              icon={<EyeIcon />}
              value={latest && num(latest.page_views) != null ? YEN.format(Number(latest.page_views)) : <Unmeasured />}
              trend={weekTrend(num(latest?.page_views), num(prev?.page_views))}
            />
            <StatCard
              label="CTR"
              icon={<MousePointerClickIcon />}
              value={latest && num(latest.ctr) != null ? `${(Number(latest.ctr) * 100).toFixed(2)}%` : <Unmeasured />}
              sub={latest && num(latest.clicks) != null ? `クリック ${YEN.format(Number(latest.clicks))}` : undefined}
            />
          </Grid>
          <Grid min="lg">
            <TrendChart
              title="AdSense 収益の推移"
              icon={<TrendingUpIcon />}
              description={`週次 (${chronological.length} 週)`}
              data={chronological}
              xKey="week"
              series={[{ key: "earnings", label: "収益" }]}
              valueFormat="yen"
              ranges={ranges}
            />
            <TrendChart
              title="PV の推移"
              icon={<ChartColumnIcon />}
              description="週次・AdSense の計測した表示"
              data={chronological}
              xKey="week"
              series={[{ key: "page_views", label: "PV" }]}
              kind="bar"
              ranges={ranges}
            />
          </Grid>
        </>
      )}

      <AdReview latest={latest?.week} />

      {/* ★計測範囲。0 と「未計測」を混同させないために必ず出す */}
      <PanelCard
        title="計測範囲"
        icon={<ScaleIcon />}
        description={
          <>
            証拠付きの販売台帳か、直近 3 日以内の自動取得 (revenue-history.json) があるチャネルを実測として扱います。どちらも無いチャネルは、0
            円ではなく <Unmeasured /> = 未計測です。
          </>
        }
      >
        <DataTable columns={["状態", "チャネル", "根拠"]}>
          {d.coverage.map((c) => (
            <Row key={c.channel}>
              <Cell nowrap>
                <StatusBadge tone={c.state === "measured" ? "good" : "neutral"}>{c.state === "measured" ? "実測" : "未計測"}</StatusBadge>
              </Cell>
              <Cell nowrap className="font-medium">
                {c.channel}
              </Cell>
              <Cell muted>{c.note}</Cell>
            </Row>
          ))}
        </DataTable>
      </PanelCard>

      <Section
        title={hasError(summary) ? "週次収益" : `週次収益 ${summary.week}`}
        note="AdSense は日〜土の推定値、販売・提携は月〜日の実績です。Kindle のロイヤリティ見積りは集計外。欠測は判定不能とします。"
      >
        {hasError(weekly) ? (
          <ErrorNote error={weekly.error} />
        ) : (
          <>
            <Grid min="sm">
              <StatCard
                label={`合計 ${weekly.week}`}
                value={weekly.status === "ok" ? `¥${YEN.format(weekly.totalYen ?? 0)}` : <Unmeasured />}
                sub={weekly.status === "ok" ? "合計に入るチャネルはすべて判定済み" : `判定できた分 ¥${YEN.format(weekly.measuredYen)}`}
              />
            </Grid>
            <DataTable columns={["チャネル", "期間", "金額", "状態", "根拠・判定不能の理由"]}>
              {weekly.channels.map((c) => (
                <Row key={c.id}>
                  <Cell nowrap>{c.label}</Cell>
                  <Cell nowrap muted>
                    {c.period === "week" ? "週" : "月累計"}
                    {c.inTotal ? "" : " (合計外)"}
                  </Cell>
                  <Cell nowrap>{c.status === "ok" && c.yen != null ? `¥${YEN.format(c.yen)}` : <Unmeasured />}</Cell>
                  <Cell nowrap>
                    <StatusBadge tone={c.status === "ok" ? "good" : "warn"}>{c.status === "ok" ? "計測済み" : "判定不能"}</StatusBadge>
                  </Cell>
                  <Cell muted>{c.detail}</Cell>
                </Row>
              ))}
            </DataTable>
          </>
        )}
      </Section>

      <Section title="販売台帳 (証拠付きの手入力・KDP)">
        {hasError(d.productSales) ? (
          <ErrorNote error={d.productSales.error} />
        ) : (
          <>
            <Grid min="sm">
              <StatCard
                label="実売額"
                value={productSales && productSales.observations.length > 0 ? `¥${YEN.format(productSales.netRevenueYen)}` : <Unmeasured />}
                sub={productSales?.latestPeriodEnd ? `最終期間 ${productSales.latestPeriodEnd}` : "証拠付き期間なし"}
              />
              <StatCard label="注文件数" value={productSales && productSales.observations.length > 0 ? YEN.format(productSales.orders) : <Unmeasured />} />
              <StatCard label="販売数" value={productSales && productSales.observations.length > 0 ? YEN.format(productSales.units) : <Unmeasured />} />
              <StatCard label="計測期間数" value={productSales ? YEN.format(productSales.observations.length) : <Unmeasured />} />
            </Grid>
            {productSales && productSales.observations.length > 0 ? (
              <DataTable columns={["チャネル", "商品", "期間", "注文", "販売数", "純売上", "証拠"]}>
                {productSales.observations.map((row) => (
                  <Row key={row.id}>
                    <Cell nowrap>{row.channel}</Cell>
                    <Cell nowrap>{row.productId}</Cell>
                    <Cell nowrap muted>
                      {row.periodStart}〜{row.periodEnd}
                    </Cell>
                    <Cell nowrap className="text-right tabular-nums">
                      {row.orders}
                    </Cell>
                    <Cell nowrap className="text-right tabular-nums">
                      {row.units}
                    </Cell>
                    <Cell nowrap className="text-right tabular-nums">
                      ¥{YEN.format(row.netRevenueYen)}
                    </Cell>
                    <Cell muted>{row.evidencePath}</Cell>
                  </Row>
                ))}
              </DataTable>
            ) : (
              <p className="text-sm text-muted-foreground">KDPの公式レポートを保存後、product-factoryの販売台帳CLIで記録します。</p>
            )}
          </>
        )}
      </Section>

      {adsense ? (
        <Section title="AdSense 週次の全列" count={weeks.length}>
          <DataGrid
            columns={adsense.columns.map((c) => ({ id: c, header: c, numeric: c !== "week", sortable: true, nowrap: true }))}
            rows={weeks.map((w) => ({
              id: String(w.week),
              cells: adsense.columns.map((c) => String(w[c] ?? "")),
              sort: adsense.columns.map((c) => (c === "week" ? String(w[c]) : num(w[c]))),
              search: String(w.week),
            }))}
            searchPlaceholder="週で絞り込み (例: 2026-W4)"
          />
        </Section>
      ) : null}

      <Section id="surfaces" title="掲載面別 (直近 4 週の合算)">
        {hasError(d.pageSurfaces) ? (
          <ErrorNote error={d.pageSurfaces.error} />
        ) : d.pageSurfaces === null ? (
          <p className="text-sm text-muted-foreground">
            掲載面の履歴 (history-page-surfaces.csv) がありません。未取得で、0 円ではありません。
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">
              {d.pageSurfaces.weeks[0]}〜{d.pageSurfaces.weeks.at(-1)} の {d.pageSurfaces.weeks.length} 週・GA4 の AdSense
              連携・全世界。合計 ¥{d.pageSurfaces.total.revenue_yen.toLocaleString()} / {d.pageSurfaces.total.page_views.toLocaleString()} PV。
              収益の総額は上の AdSense の値を使い、この表は掲載面どうしの比較に使う。同じ数字は npm run adsense:surfaces で出る。
              {d.pageSurfaces.search.missingWeeks.length === 0
                ? ` 検索は GSC のページ別 (確定 7 日・同じ週) で、クリック ${Number(d.pageSurfaces.search.clicks).toLocaleString()} / 表示 ${Number(d.pageSurfaces.search.impressions).toLocaleString()}。収益とは母集団が違うので割らない。`
                : ` 検索は ${d.pageSurfaces.search.missingWeeks.join("・")} のページ別の写しが無いので出していない (未取得)。`}
            </p>
            <DataTable columns={["掲載面", "ページ種別", "PV", "広告の表示", "収益 (円)", "構成比 (%)", "1,000 PV あたり (円)", "検索クリック", "検索の表示"]}>
              {d.pageSurfaces.rows.map((r) => (
                <Row key={r.surface}>
                  <Cell nowrap>{r.label}</Cell>
                  <Cell nowrap muted>{r.page_type_label}</Cell>
                  <Cell nowrap muted>{r.page_views.toLocaleString()}</Cell>
                  <Cell nowrap muted>{r.ad_impressions.toLocaleString()}</Cell>
                  <Cell nowrap>{r.revenue_yen.toLocaleString()}</Cell>
                  <Cell nowrap muted>{r.revenue_share === "" ? "—" : r.revenue_share}</Cell>
                  <Cell nowrap muted>{r.revenue_per_1000_pv === "" ? "— (PV なし)" : r.revenue_per_1000_pv}</Cell>
                  <Cell nowrap muted>{r.search_clicks === undefined ? "未取得" : r.search_clicks.toLocaleString()}</Cell>
                  <Cell nowrap muted>{r.search_impressions === undefined ? "未取得" : r.search_impressions.toLocaleString()}</Cell>
                </Row>
              ))}
            </DataTable>
          </div>
        )}
      </Section>

      <Section title="内訳 (最新週)">
        {hasError(d.breakdowns) ? (
          <ErrorNote error={d.breakdowns.error} />
        ) : d.breakdowns.length === 0 ? (
          <p className="text-sm text-muted-foreground">内訳 CSV がありません。</p>
        ) : (
          <Tabs defaultValue={d.breakdowns[0].file}>
            <TabsList className="flex-wrap">
              {d.breakdowns.map((b) => (
                <TabsTrigger key={b.file} value={b.file}>
                  {b.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {d.breakdowns.map((b) => (
              <TabsContent key={b.file} value={b.file} className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">{b.latestWeek} の上位 10 行</p>
                <DataTable columns={b.columns}>
                  {b.rows.slice(0, 10).map((r, i) => (
                    <Row key={i}>
                      {b.columns.map((c) => (
                        <Cell key={c} nowrap muted={c !== "earnings"}>
                          {String(r[c] ?? "")}
                        </Cell>
                      ))}
                    </Row>
                  ))}
                </DataTable>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </Section>

      <Section title="改善候補">
        {hasError(d.candidates) ? (
          <ErrorNote error={d.candidates.error} />
        ) : d.candidates.candidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">候補はありません ({d.candidates.week ?? "—"})。</p>
        ) : (
          <DataTable columns={["候補", "対象"]}>
            {d.candidates.candidates.map((c, i) => (
              <Row key={i}>
                <Cell nowrap className="font-medium">
                  {String(c.id ?? c.rule ?? i)}
                </Cell>
                <Cell muted>{String(c.key ?? "")}</Cell>
              </Row>
            ))}
          </DataTable>
        )}
      </Section>

      <Section title="週次レポート (LATEST.md)">
        {hasError(d.latestMd) ? (
          <ErrorNote error={d.latestMd.error} />
        ) : (
          <Collapsible className="flex flex-col gap-2">
            <CollapsibleTrigger render={<Button variant="outline" size="sm" className="self-start" />}>本文を開く・閉じる</CollapsibleTrigger>
            <CollapsibleContent>
              <pre className="max-h-96 overflow-auto rounded-lg border bg-muted p-3 font-mono text-xs leading-relaxed">{d.latestMd}</pre>
            </CollapsibleContent>
          </Collapsible>
        )}
      </Section>
    </>
  );
}
