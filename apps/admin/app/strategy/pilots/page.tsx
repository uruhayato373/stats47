import { CircleHelpIcon, CirclePauseIcon, HourglassIcon, TimerIcon } from "lucide-react";

import { Cell, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import type { MetricStatus, PilotState } from "@/lib/pilot-board";
import { EXPERIMENTS_PATH, otherExperiments, pilotBoard } from "@/lib/server/pilot-board";

import { PilotCriteria } from "./pilot-criteria";

export const dynamic = "force-dynamic";
export const metadata = { title: "実験と pilot — stats47 admin" };

/**
 * 実験と pilot: 実験の台帳 (data/business/experiments.json) のうち、収益化の pilot (pilot 欄を持つ実験) を
 * 開始日・判定日・指標の現在値・合格と撤退の基準で並べ、その下に終えていないほかの実験を出す。読み取り専用。
 * 書き手は実験のスキル (nsm-experiment) と .claude/scripts/lib/experiments-state.mjs。
 */

const experimentStatusLabel: Record<string, string> = {
  proposed: "提案中",
  running: "実行中",
  measuring: "計測中",
  paused: "保留",
};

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

/** 実験と pilot (型 B: 一覧・キュー)。件数 → 収益化の pilot → そのほかの実験 → 決まり */
export default function PilotBoardPage() {
  const board = pilotBoard();
  const count = (s: PilotState) => board.rows.filter((r) => r.state === s).length;
  const overdueNoData = board.rows.filter((r) => r.state === "no-data" && r.judgeOverdue).length;
  const others = otherExperiments();

  return (
    <>
      <PageHeading title="実験と pilot" source={`${EXPERIMENTS_PATH} + data/ の週次記録`}>
        <p className="max-w-4xl text-sm text-muted-foreground">試している施策が、判定日までに判定できる状態か、判定日を過ぎていないかを見る。</p>
      </PageHeading>

      {board.error ? <ErrorNote error={board.error} /> : null}

      <Grid min="sm">
        <StatCard label="計測中" icon={<TimerIcon />} value={String(count("measuring"))} sub={`今日 ${board.today}`} tone="good" />
        <StatCard label="判定待ち" icon={<HourglassIcon />} value={String(count("due"))} sub="判定日を過ぎた" tone={count("due") ? "warn" : "good"} />
        <StatCard label="判定不能" icon={<CircleHelpIcon />} value={String(count("no-data"))} sub={overdueNoData ? `うち ${overdueNoData} 件は判定日を過ぎた` : "記録なし・古い記録"} tone={count("no-data") ? "bad" : "good"} />
        <StatCard label="未開始・保留" icon={<CirclePauseIcon />} value={String(count("not-started") + count("paused"))} sub="開始日なし / 保留" tone="neutral" />
      </Grid>

      <Section title="収益化の pilot" count={board.rows.length}>
        <DataTable columns={["pilot", "状態", "開始日", "判定日", "指標と現在値", "合格・撤退の基準"]}>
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
            </Row>
          ))}
        </DataTable>
      </Section>

      <Section title="そのほかの実験" count={others.length}>
        <DataTable columns={["実験", "状態", "次の確認"]}>
          {others.map((e) => (
            <Row key={e.id}>
              <Cell>{e.title}</Cell>
              <Cell nowrap>
                <StatusBadge tone={e.status === "paused" ? "neutral" : e.status === "proposed" ? "neutral" : "info"}>
                  {experimentStatusLabel[e.status] ?? e.status}
                </StatusBadge>
              </Cell>
              <Cell nowrap muted>
                {e.nextCheckDate ?? "—"}
              </Cell>
            </Row>
          ))}
        </DataTable>
      </Section>

      <Section title="この画面の決まり">
        <ul className="m-0 flex max-w-4xl list-disc flex-col gap-1 pl-5 text-xs text-muted-foreground">
          <li>記録が無い指標や古い記録は 0 と読まずに「判定不能」と出す。</li>
          <li>GA4 の導線クリックは直近 28 日の累計なので、開始日より前の日を含む窓は使わない。</li>
          <li>開始日・指標・状態を変えるときは、実験のスキル (nsm-experiment) で実験の台帳を書き換える。</li>
        </ul>
      </Section>
    </>
  );
}
