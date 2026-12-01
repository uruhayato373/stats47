import { CircleHelpIcon, CirclePauseIcon, HourglassIcon, TimerIcon } from "lucide-react";

import { Cell, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import type { MetricStatus, PilotState } from "@/lib/pilot-board";
import { PILOT_BOARD_PATH, pilotBoard } from "@/lib/server/pilot-board";

import { PilotCriteria } from "./pilot-criteria";

export const dynamic = "force-dynamic";
export const metadata = { title: "pilot 判定 — stats47 admin" };

/**
 * pilot 判定ボード: 収益化戦略 §3.5 の回収経路3つ・§3.6 の商品の展開順序・§6 の YouTube pilot を、
 * 開始日・判定日・指標の現在値・合格と撤退の基準で 1 か所に並べる。読み取り専用。入力は data/business/pilot-board.json。
 */

const stateLabel: Record<PilotState, string> = {
  "not-started": "未開始",
  paused: "保留",
  "no-data": "判定不能",
  measuring: "計測中",
  due: "判定待ち",
};
const stateTone = {
  "not-started": "neutral",
  paused: "neutral",
  "no-data": "bad",
  measuring: "info",
  due: "warn",
} as const;
const metricTone: Record<MetricStatus, "good" | "warn" | "bad" | "info"> = {
  ok: "good",
  waiting: "info",
  missing: "bad",
  stale: "warn",
};
const metricLabel: Record<MetricStatus, string> = { ok: "記録あり", waiting: "窓待ち", missing: "記録なし", stale: "記録が古い" };

/** pilot 判定 (型 B: 一覧・キュー)。件数 → pilot 一覧 */
export default function PilotBoardPage() {
  const board = pilotBoard();
  const count = (s: PilotState) => board.rows.filter((r) => r.state === s).length;
  const overdueNoData = board.rows.filter((r) => r.state === "no-data" && r.judgeOverdue).length;

  return (
    <>
      <PageHeading title="pilot 判定" source={`${PILOT_BOARD_PATH} + data/ の週次記録`}>
        <p className="max-w-4xl text-sm text-muted-foreground">
          収益化の pilot を、開始日・判定日・判定に使う指標の現在値で並べる。記録が無い指標や古い記録は 0 と読まずに「判定不能」と出す。
          GA4 の導線クリックは直近 28 日の累計なので、開始日より前の日を含む窓は使わない。開始日や指標を変えるときは台帳を編集する。
        </p>
      </PageHeading>

      {board.error ? <ErrorNote error={board.error} /> : null}

      <Grid min="sm">
        <StatCard label="計測中" icon={<TimerIcon />} value={String(count("measuring"))} sub={`今日 ${board.today}`} tone="good" />
        <StatCard label="判定待ち" icon={<HourglassIcon />} value={String(count("due"))} sub="判定日を過ぎた" tone={count("due") ? "warn" : "good"} />
        <StatCard label="判定不能" icon={<CircleHelpIcon />} value={String(count("no-data"))} sub={overdueNoData ? `うち ${overdueNoData} 件は判定日を過ぎた` : "記録なし・古い記録"} tone={count("no-data") ? "bad" : "good"} />
        <StatCard label="未開始・保留" icon={<CirclePauseIcon />} value={String(count("not-started") + count("paused"))} sub="開始日なし / 実験台帳で保留" tone="neutral" />
      </Grid>

      <Section title="pilot 一覧" count={board.rows.length}>
        <DataTable columns={["pilot", "状態", "開始日", "判定日", "指標と現在値", "合格・撤退の基準", "参照"]}>
          {board.rows.map((row) => (
            <Row key={row.id}>
              <Cell>
                <div className="min-w-48">
                  <div className="font-semibold">{row.title}</div>
                  <div className="text-xs text-muted-foreground">{row.route}</div>
                </div>
              </Cell>
              <Cell>
                <div className="flex min-w-40 flex-col gap-1">
                  <StatusBadge tone={stateTone[row.state]}>{stateLabel[row.state]}</StatusBadge>
                  {row.state === "no-data" && row.judgeOverdue ? <StatusBadge tone="warn">判定日を過ぎた</StatusBadge> : null}
                  <div className="text-xs text-muted-foreground">{row.stateNote}</div>
                </div>
              </Cell>
              <Cell>
                <div className="min-w-28">
                  <div>{row.start ?? "—"}</div>
                  <div className="text-xs text-muted-foreground">{row.startEvidence}</div>
                </div>
              </Cell>
              <Cell>
                <div className="min-w-28">
                  <div>
                    {row.judgeDate ?? "—"}
                    {row.daysLeft !== null && row.daysLeft > 0 ? (
                      <span className="ml-1 text-xs text-muted-foreground">(残り {row.daysLeft} 日)</span>
                    ) : null}
                  </div>
                  <div className="text-xs text-muted-foreground">{row.judgeSource}</div>
                </div>
              </Cell>
              <Cell>
                <ul className="flex min-w-72 flex-col gap-1.5">
                  {row.metrics.map((m) => (
                    <li key={m.label}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge tone={metricTone[m.status]}>{metricLabel[m.status]}</StatusBadge>
                        <span className="font-medium">{m.label}</span>
                        {m.value ? <span>{m.value}</span> : null}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {m.note}
                        {m.observedAt ? ` (記録日 ${m.observedAt})` : ""}
                      </div>
                    </li>
                  ))}
                </ul>
              </Cell>
              <Cell>
                <PilotCriteria criteria={row.criteria} />
              </Cell>
              <Cell nowrap muted>
                <code className="font-mono text-xs">{row.card}</code>
              </Cell>
            </Row>
          ))}
        </DataTable>
      </Section>
    </>
  );
}
