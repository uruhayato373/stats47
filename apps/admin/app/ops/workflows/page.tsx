import { ActivityIcon, CircleAlertIcon, ClockIcon, HeartPulseIcon, WorkflowIcon } from "lucide-react";
import Link from "next/link";

import { DataGrid, StatCard, StatusBadge, TrendChart, type Tone } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { DetailSheet, SheetBlock } from "@/components/ops/detail-sheet";
import { ErrorNote, Freshness, PageHeading } from "@/components/ops/primitives";
import { buttonVariants } from "@stats47/components";
import { hasError } from "@/lib/server/state-io";
import { cadenceOf, healthReason, healthState, scheduleSortKey, workflowCatalog, WORKFLOW_CATALOG, type WorkflowEntry } from "@/lib/server/workflows";

export const dynamic = "force-dynamic";
export const metadata = { title: "CI ワークフロー — stats47 admin" };

/**
 * /ops/workflows — 全 GitHub Actions workflow の起動条件・直近の結果・cron の健全性を目視する画面 (型 B: 一覧)。
 * 読み取り専用。データは `npm run ci:workflows` (preadmin でも実行) が書く .local/ci/workflows.json (GitHub から作る手元の写し。git に置かない)。
 * 健全性は週次レビューの CI の健全性 (weekly-audits/ci-health.sh) と同じファイル・同じ判定 (workflow-health-core.mjs)。
 * 表は判断の 4 列だけ。実行の履歴・連続失敗・最後の成功・健全性の理由・集計時刻は、名前を押すと右から開く詳細に置く。
 */

const FILTERS = {
  all: { label: "すべて", test: () => true },
  failing: { label: "直近が失敗", test: (w: WorkflowEntry) => w.last?.conclusion === "failure" },
  unhealthy: { label: "cron の異常", test: (w: WorkflowEntry) => healthState(w) === "unhealthy" },
  daily: { label: "毎日", test: (w: WorkflowEntry) => cadenceOf(w) === "daily" },
  weekly: { label: "毎週", test: (w: WorkflowEntry) => cadenceOf(w) === "weekly" },
  monthly: { label: "毎月", test: (w: WorkflowEntry) => cadenceOf(w) === "monthly" },
  none: { label: "定期実行なし", test: (w: WorkflowEntry) => cadenceOf(w) === "none" },
  manual: { label: "手動のみ", test: (w: WorkflowEntry) => w.triggers.length === 1 && w.triggers[0] === "workflow_dispatch" },
  disabled: { label: "無効・未登録", test: (w: WorkflowEntry) => w.state !== "active" },
} as const;
type FilterKey = keyof typeof FILTERS;

const CONCLUSION: Record<string, { label: string; tone: Tone }> = {
  success: { label: "成功", tone: "good" },
  failure: { label: "失敗", tone: "bad" },
  cancelled: { label: "取消", tone: "neutral" },
  skipped: { label: "スキップ", tone: "neutral" },
};

const jst = (iso: string) =>
  new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });

function lastCell(w: WorkflowEntry) {
  if (!w.last) return <span className="text-muted-foreground">実行なし</span>;
  const c =
    w.last.status !== "completed"
      ? { label: "実行中", tone: "info" as Tone }
      : (CONCLUSION[w.last.conclusion ?? ""] ?? { label: w.last.conclusion ?? "?", tone: "neutral" as Tone });
  return (
    <div className="flex flex-col gap-0.5">
      <a href={w.last.url} target="_blank" rel="noreferrer">
        <StatusBadge tone={c.tone}>{c.label}</StatusBadge>
      </a>
      <span className="text-xs text-muted-foreground">
        {jst(w.last.createdAt)} · {w.last.event}
      </span>
    </div>
  );
}

function stateBadge(state: string) {
  if (state === "active") return <StatusBadge tone="good">有効</StatusBadge>;
  if (state === "unregistered")
    return (
      <StatusBadge tone="info" title="main にまだ無い (定期実行は main の定義で動く)">
        未登録
      </StatusBadge>
    );
  return <StatusBadge tone="warn">{state === "disabled_manually" ? "手動で無効" : state}</StatusBadge>;
}

/** 直近の結果の絞り込み値 (DataGrid の facets と照合) */
function lastFacet(w: WorkflowEntry) {
  if (!w.last) return "none";
  if (w.last.status !== "completed") return "running";
  return w.last.conclusion ?? "unknown";
}

const HEALTH_BADGE = {
  unhealthy: <StatusBadge tone="bad">異常</StatusBadge>,
  healthy: <StatusBadge tone="good">健全</StatusBadge>,
  unknown: <span className="text-muted-foreground">判定なし</span>,
} as const;

const runMark = (r: WorkflowEntry["runs"][number]) =>
  r.status !== "completed" ? { label: "実行中", tone: "info" as Tone } : (CONCLUSION[r.conclusion ?? ""] ?? { label: r.conclusion ?? "?", tone: "neutral" as Tone });

/** 名前を押すと開く詳細: 判断に使わない補足 (目的・履歴・連続失敗・最後の成功・理由・集計時刻) */
function WorkflowDetail({ w, minStreak, fetchedAt }: { w: WorkflowEntry; minStreak: number; fetchedAt: string }) {
  const state = healthState(w);
  return (
    <DetailSheet label={w.name} title={w.name} description={w.purpose ?? undefined} badge={state === "unknown" ? undefined : HEALTH_BADGE[state]}>
      <SheetBlock title="健全性の理由">
        <p className="m-0">{healthReason(w, minStreak)}</p>
      </SheetBlock>
      <SheetBlock title="ファイル">
        <code className="break-all font-mono text-xs">.github/workflows/{w.file}</code>
        {w.state !== "active" ? <div>{stateBadge(w.state)}</div> : null}
      </SheetBlock>
      <SheetBlock title="連続失敗と最後の成功">
        <ul className="m-0 flex flex-col gap-1">
          <li className="flex justify-between gap-3">
            <span>定期実行の連続失敗</span>
            <span className="text-muted-foreground">{w.health ? `${w.health.failureStreak} 回` : "—"}</span>
          </li>
          <li className="flex justify-between gap-3">
            <span>全ての起動の連続失敗</span>
            <span className="text-muted-foreground">{w.failureStreak} 回</span>
          </li>
          <li className="flex justify-between gap-3">
            <span>最後の成功</span>
            <span className="text-muted-foreground">{w.lastSuccessAt ? jst(w.lastSuccessAt) : "—"}</span>
          </li>
        </ul>
      </SheetBlock>
      <SheetBlock title={`直近の実行 (${w.runs.length} 回・新しい順)`}>
        {w.runs.length === 0 ? (
          <span className="text-muted-foreground">実行なし</span>
        ) : (
          <ul className="m-0 flex flex-col gap-1">
            {w.runs.map((r) => {
              const c = runMark(r);
              return (
                <li key={r.databaseId} className="flex items-center justify-between gap-3">
                  <a href={r.url} target="_blank" rel="noreferrer">
                    <StatusBadge tone={c.tone}>{c.label}</StatusBadge>
                  </a>
                  <span className="text-xs text-muted-foreground">
                    {jst(r.createdAt)} · {r.event}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </SheetBlock>
      <p className="m-0 text-xs text-muted-foreground">集計 {jst(fetchedAt)}</p>
    </DetailSheet>
  );
}

export default async function WorkflowsPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f } = await searchParams;
  const filter: FilterKey = f && f in FILTERS ? (f as FilterKey) : "all";
  const v = workflowCatalog();
  const question = <p className="max-w-4xl text-sm text-muted-foreground">どの CI ワークフローが、いつ何で動き、直近の結果と定期実行は健全か。</p>;
  if (hasError(v)) {
    return (
      <>
        <PageHeading title="CI ワークフロー" source={WORKFLOW_CATALOG}>
          {question}
        </PageHeading>
        <ErrorNote error={v.error} />
      </>
    );
  }
  if (!v) {
    return (
      <>
        <PageHeading title="CI ワークフロー" source={WORKFLOW_CATALOG}>
          {question}
        </PageHeading>
        <p className="text-sm text-muted-foreground">
          まだ集計されていない。<code className="font-mono text-xs">npm run ci:workflows</code> を実行してから再読み込みする。
        </p>
      </>
    );
  }
  const all = v.workflows;
  // 毎日・毎週・毎月は動く順 (日本時間)、それ以外は連続失敗の多い順
  const byTime = filter === "daily" || filter === "weekly" || filter === "monthly";
  const rows = all
    .filter(FILTERS[filter].test)
    .sort((a, b) => (byTime ? scheduleSortKey(a) - scheduleSortKey(b) : b.failureStreak - a.failureStreak) || a.file.localeCompare(b.file));
  const failing = all.filter(FILTERS.failing.test).length;
  const unhealthy = all.filter(FILTERS.unhealthy.test).length;

  // 全 workflow の実行を日本時間の日ごとに数える (古い順)。runs は各 workflow の直近 perWorkflow 回だけ
  const byDay = new Map<string, { success: number; failure: number; other: number }>();
  for (const w of all) {
    for (const r of w.runs) {
      const day = new Date(r.createdAt).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
      const cur = byDay.get(day) ?? { success: 0, failure: 0, other: 0 };
      if (r.status === "completed" && r.conclusion === "success") cur.success += 1;
      else if (r.status === "completed" && r.conclusion === "failure") cur.failure += 1;
      else cur.other += 1;
      byDay.set(day, cur);
    }
  }
  const runTrend = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, c]) => ({ day, ...c }));

  return (
    <>
      <PageHeading title="CI ワークフロー" source={WORKFLOW_CATALOG}>
        {question}
      </PageHeading>

      <Grid min="sm">
        <StatCard
          label="ワークフロー"
          icon={<WorkflowIcon />}
          value={all.length}
          sub={`毎日 ${all.filter(FILTERS.daily.test).length}・毎週 ${all.filter(FILTERS.weekly.test).length}・毎月 ${all.filter(FILTERS.monthly.test).length}・定期実行なし ${all.filter(FILTERS.none.test).length}`}
        />
        <StatCard
          label="cron の異常"
          icon={<HeartPulseIcon />}
          value={unhealthy}
          tone={unhealthy ? "bad" : "good"}
          sub={`対象 ${all.filter((w) => w.health).length}・無効・未登録 ${all.filter(FILTERS.disabled.test).length}`}
        />
        <StatCard label="直近が失敗" icon={<CircleAlertIcon />} value={failing} tone={failing ? "bad" : "good"} />
        <StatCard
          label="集計した時刻"
          icon={<ClockIcon />}
          value={<Freshness iso={v.generatedAt} />}
          sub={`取得エラー ${v.errors.length}`}
        />
      </Grid>

      {runTrend.length >= 3 ? (
        <TrendChart
          title="実行の推移"
          icon={<ActivityIcon />}
          description={`日次・各 workflow の直近 ${v.perWorkflow} 回を日本時間の日で数えた件数 (古い日ほど欠ける)`}
          data={runTrend}
          xKey="day"
          series={[
            { key: "success", label: "成功" },
            { key: "failure", label: "失敗" },
            { key: "other", label: "取消・スキップ・実行中" },
          ]}
          kind="bar"
          stacked
          ranges={[
            { label: "直近 30 日", last: Math.min(30, runTrend.length) },
            { label: "直近 14 日", last: 14 },
            { label: "全期間", last: runTrend.length },
          ]}
        />
      ) : null}

      <div className="flex flex-wrap gap-2">
        {(Object.keys(FILTERS) as FilterKey[]).map((k) => (
          <Link key={k} href={k === "all" ? "/ops/workflows" : `/ops/workflows?f=${k}`} className={buttonVariants({ variant: k === filter ? "default" : "outline", size: "sm" })}>
            {FILTERS[k].label} ({all.filter(FILTERS[k].test).length})
          </Link>
        ))}
      </div>

      <Section title={FILTERS[filter].label} count={rows.length}>
        <DataGrid
          columns={[
            { id: "name", header: "ワークフロー", sortable: true },
            { id: "trigger", header: "起動" },
            { id: "last", header: "直近の結果", nowrap: true, sortable: true },
            { id: "health", header: "健全性", nowrap: true, sortable: true },
          ]}
          rows={rows.map((w) => ({
            id: w.file,
            cells: [
              <span key="n" className="flex items-center gap-2">
                <WorkflowDetail w={w} minStreak={v.minStreak} fetchedAt={v.generatedAt} />
                {w.state !== "active" ? stateBadge(w.state) : null}
              </span>,
              <div key="t">
                <div className="text-xs">{w.schedules.map((s) => s.jst).join(" / ") || "—"}</div>
                <div className="text-xs text-muted-foreground">{w.triggers.filter((t) => t !== "schedule").join("・")}</div>
              </div>,
              lastCell(w),
              HEALTH_BADGE[healthState(w)],
            ],
            sort: [w.name, null, w.last?.createdAt ?? null, healthState(w)],
            search: `${w.name} ${w.file} ${w.purpose ?? ""}`,
            facet: lastFacet(w),
            tone: healthState(w) === "unhealthy" ? "bad" : w.last?.conclusion === "failure" ? "warn" : undefined,
          }))}
          facets={[
            { value: "success", label: "直近 成功" },
            { value: "failure", label: "直近 失敗" },
            { value: "cancelled", label: "直近 取消" },
            { value: "skipped", label: "直近 スキップ" },
            { value: "running", label: "実行中" },
            { value: "none", label: "実行なし" },
          ]}
          pageSize={100}
          searchPlaceholder="名前・ファイル・目的で絞り込み"
        />
      </Section>

      <p className="m-0 max-w-4xl text-xs text-muted-foreground">
        定期実行は main にある定義で動く。Mac の launchd で動く定期実行と、週次レビューで手で回す週次の取得は{" "}
        <Link href="/ops/mac-schedule" className="font-medium underline-offset-4 hover:underline">
          Mac の定期実行
        </Link>{" "}
        を見る。最新にするには <code className="font-mono text-xs">npm run ci:workflows</code> を実行して再読み込みする (
        <code className="font-mono text-xs">npm run admin</code> の起動時にも走る)。健全性は定期実行 (schedule) の直近 {v.scheduleRuns} 回だけで判定し、
        {v.minStreak} 回続けて失敗するか、予定の枠に起動しなければ異常にする。
      </p>
    </>
  );
}
