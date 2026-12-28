import { kpiPeriod } from "@/lib/kpi-period";
import { kpiChange, signedPercent, targetRate } from "@/lib/kpi-progress";
import Link from "next/link";

import { Cell, DataTable, Row, StatusBadge, type Tone } from "@/components/admin-ui";
import { Section } from "@/components/layout-primitives";
import { ErrorNote, Freshness, Unmeasured } from "@/components/ops/primitives";
import { hasError } from "@/lib/server/state-io";
import { readKpiSummary } from "@/lib/server/kpi";

/**
 * トップの KPI ツリー (NSM → 駆動 KPI → ガードレール)。値は週次 CI の measurement-cycle が正典で、
 * 画面は読むだけ。値の無い KPI は 0 にせず「—」と状態の理由を出す。施策は /plan/backlog の改善台帳へ飛ぶ。
 */

const TIER_LABEL = { nsm: "NSM", driver: "駆動", guardrail: "守り" } as const;

/** 計測できているかの状態。良し悪しは「比較」と「目標」の列で読む */
const STATUS: Record<string, { tone: Tone; label: string }> = {
  ok: { tone: "good", label: "計測済み" },
  partial: { tone: "info", label: "一部" },
  degraded: { tone: "warn", label: "劣化" },
  stale: { tone: "warn", label: "古い" },
  missing: { tone: "bad", label: "欠測" },
  unmeasurable: { tone: "neutral", label: "判定不能" },
  "not-connected": { tone: "neutral", label: "未接続" },
};

export function KpiTree() {
  const summary = readKpiSummary();
  if (hasError(summary)) return <ErrorNote error={summary.error} />;
  return (
    <Section
      id="kpi"
      title={
        <>
          KPI ツリー <span className="text-sm font-normal text-muted-foreground">更新</span> <Freshness iso={summary.generatedAt} />
        </>
      }
    >
      <DataTable columns={["階層", "KPI", "今週", "比較", "目標", "計測", "施策"]}>
        {summary.nodes.map((n) => {
          const status = STATUS[n.status] ?? { tone: "neutral" as Tone, label: n.status };
          const change = kpiChange(n);
          const rate = targetRate(n);
          return (
            <Row key={n.id}>
              <Cell nowrap muted>
                {TIER_LABEL[n.tier]}
              </Cell>
              <Cell>
                {n.focus ? "★ " : ""}
                {n.label}<div className="text-xs text-muted-foreground">{kpiPeriod(n.id,n.unit,summary.week)}</div>
              </Cell>
              <Cell nowrap>{n.value ?? <Unmeasured />}</Cell>
              <Cell nowrap muted>
                {n.previous ?? <Unmeasured />}{change !== null && <span className="ml-1">({signedPercent(change)})</span>}{n.previous && n.compareWeek && <div className="text-xs">{n.compareWeek}</div>}
              </Cell>
              <Cell nowrap title={n.target?.basis}>
                {n.target ? `${n.target.value.toLocaleString("ja-JP")} (${n.target.dueWeek})` : <Unmeasured />}
                {rate !== null && <div><StatusBadge tone={rate >= 100 ? "good" : "warn"}>{rate >= 100 ? "達成" : `未達 ${rate}%`}</StatusBadge></div>}
              </Cell>
              <Cell>
                <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
              </Cell>
              <Cell nowrap>
                {n.improvements.length ? (
                  <Link href="/strategy/effects" className="font-medium underline-offset-4 hover:underline" title={n.improvements.join("\n")}>
                    {n.improvements.length} 件
                  </Link>
                ) : (
                  <Unmeasured />
                )}
              </Cell>
            </Row>
          );
        })}
      </DataTable>
    </Section>
  );
}
