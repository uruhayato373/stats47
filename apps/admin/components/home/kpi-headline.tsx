import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { StatCard, StatusBadge, type StatTrend } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { hasError } from "@/lib/server/state-io";
import { kpiPeriod } from "@/lib/kpi-period";
import { readKpiSummary, readWeeklyRevenue, type KpiNode } from "@/lib/server/kpi";

/**
 * ホームの補足指標: KGI (週次収益 = NSM) とチャネル別の内訳、重点 KPI のタイル。
 * 値は KPI ツリーと同じ週・同じ計算 (weekly-revenue.mjs / measurement-cycle) を読むだけ。欠測は 0 にせず「判定不能」と出す。
 */

const yen = (v: number) => `¥${v.toLocaleString("ja-JP")}`;

/** "16701" → "16,701"。% や文章の値はそのまま */
function formatValue(v: string): string {
  return /^-?\d+(\.\d+)?$/.test(v) ? Number(v).toLocaleString("ja-JP") : v;
}

/** 増減は数値のチップに出し、比べた相手・目標は乗せたときの詳細の枠に出す */
function trendOf(n: KpiNode, fallbackCompareWeek: string): StatTrend | undefined {
  const now = Number.parseFloat(n.value ?? "");
  const prev = Number.parseFloat(n.previous ?? "");
  if (!Number.isFinite(now) || !Number.isFinite(prev) || prev === 0) return undefined;
  const pct = ((now - prev) / Math.abs(prev)) * 100;
  const week = n.compareWeek ?? fallbackCompareWeek;

  const rows: NonNullable<StatTrend["rows"]> = [
    { label: "増減", value: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%` },
    { label: "比較対象", value: kpiPeriod(n.id,n.unit,week) },
    { label: "その値", value: formatValue(n.previous ?? "") },
  ];
  if (n.target) {
    rows.push({ label: "目標", value: `${n.target.value.toLocaleString("ja-JP")} (${n.target.dueWeek})` });
    if (n.target.value > 0) rows.push({ label: "達成率", value: `${Math.round((now / n.target.value) * 100)}%` });
  }
  return {
    label: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`,
    rows,
    direction: pct > 0 ? "up" : pct < 0 ? "down" : "flat",
  };
}

function targetText(n: KpiNode): string | null {
  if (!n.target) return null;
  const now = Number.parseFloat(n.value ?? "");
  const rate = Number.isFinite(now) && n.target.value > 0 ? ` (達成 ${Math.round((now / n.target.value) * 100)}%)` : "";
  return `目標 ${n.target.value.toLocaleString("ja-JP")} / ${n.target.dueWeek}${rate}`;
}

/** 見出しの右の小さな矢印。詳細の画面へ飛ぶ (画面の中の移動なので外部リンクの矢印にしない) */
function DetailLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="ml-1 inline-flex items-center rounded-md p-1 align-middle text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <ArrowRightIcon className="size-4" aria-hidden />
    </Link>
  );
}

/** 要確認とみなす状態。ok と、まだ接続していない・判定待ちの状態は数えない */
const ATTENTION = new Set(["degraded", "partial", "stale", "missing"]);

export function KpiHeadline() {
  const summary = readKpiSummary();
  if (hasError(summary)) return <ErrorNote error={summary.error} />;
  const revenue = readWeeklyRevenue(summary.week);
  const focus = summary.nodes.filter((n) => n.focus);
  const attention = summary.nodes.filter((n) => ATTENTION.has(n.status)).length;
  return (
    <>
      <Section id="kgi" title={<>週次収益 <DetailLink href="/strategy/revenue" label="売上の画面でチャネル別を見る" /></>}>
        {hasError(revenue) ? <ErrorNote error={revenue.error} /> : (
          <p className="text-sm">
            <strong className="text-lg">{revenue.status === "ok" && revenue.totalYen != null ? yen(revenue.totalYen) : "判定不能"}</strong>
            {"　"}{summary.week}　{revenue.channels.filter(c=>c.inTotal).map(c=>c.label+" "+(c.status==="ok" && c.yen!=null?yen(c.yen):"判定不能")).join(" ／ ")}
            <span className="block text-muted-foreground">AdSense は日〜土の推定値。販売・提携は月〜日。各収益の集計範囲は売上画面で確認できます。</span>
          </p>
        )}
      </Section>
      <Section
        id="focus-kpi"
        title={
          <>
            重点 KPI
            <DetailLink href="/strategy/status#kpi" label="経営状況で全指標の一覧を見る" />
            {attention > 0 ? (
              <Link href="/strategy/status#kpi" className="ml-2 align-middle">
                <StatusBadge tone="warn">要確認 {attention} 件</StatusBadge>
              </Link>
            ) : null}
          </>
        }
      >
        <Grid min="sm">
          {focus.map((n) => {
            const trend = trendOf(n, summary.compareWeek);
            return (
              <StatCard
                key={n.id}
                label={n.label}
                value={n.value ? formatValue(n.value) : "判定不能"}
                tone={n.value ? "neutral" : "warn"}
                trend={trend}
                sub={<>{kpiPeriod(n.id,n.unit,summary.week)}{n.compareWeek && trend && <span className="block">比較 {n.compareWeek}{n.id==="site-circulation-rate"?"（21日重複）":""}</span>}{!trend && <span className="block">{targetText(n) ?? n.note}</span>}</>}
              />
            );
          })}
        </Grid>
        {attention>0 && <ul className="space-y-1 text-sm">
          {summary.nodes.filter(n=>ATTENTION.has(n.status)).map(n=><li key={n.id}>
            <Link className="underline" href={n.id==="index-coverage-rate"?"/site/index-coverage":"/ops/auth"}>{n.label}</Link>　{n.note ?? n.status}
          </li>)}
        </ul>}
      </Section>
    </>
  );
}
