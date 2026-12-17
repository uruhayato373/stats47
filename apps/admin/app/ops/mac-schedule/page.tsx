import { CalendarClockIcon, ClipboardCheckIcon, GitCompareIcon, PackageXIcon } from "lucide-react";
import Link from "next/link";

import { Cell, DataTable, Row, StatCard, StatusBadge, type Tone } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Alert, AlertDescription } from "@stats47/components";
import { macSchedule, slotLabel, DAILY_TASK_RECORD, SCHEDULE_DIR, type LogStatus, type MacJob } from "@/lib/server/mac-schedule";
import { dailyStaleHours } from "@/lib/server/auth-status";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mac の定期実行 — stats47 admin" };

/**
 * /ops/mac-schedule — Mac の定期実行の定義・この Mac への登録・最後の結果と、土曜の週次レビューの最初に回る
 * 週次の取得 (npm run weekly:collect) の結果を目視する画面。毎日の定期実行は日次タスクの 1 本で、段ごとの結果はその記録から出す。
 * 読み取り専用。launchctl は呼ばず、リポジトリの plist・~/Library/LaunchAgents・~/Library/Logs/stats47・.local/daily-task を読む。
 * GitHub Actions の定期実行は /ops/workflows。
 */

const jst = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

const RESULT: Record<LogStatus["result"], { label: string; tone: Tone }> = {
  ok: { label: "成功", tone: "good" },
  failed: { label: "失敗", tone: "bad" },
  running: { label: "実行中か途中で停止", tone: "warn" },
  none: { label: "記録なし", tone: "neutral" },
};

function resultCell(log: LogStatus) {
  const r = RESULT[log.result];
  return (
    <div className="flex flex-col gap-0.5">
      <span>
        <StatusBadge tone={r.tone}>
          {r.label}
          {log.rc !== null ? ` (rc=${log.rc})` : ""}
        </StatusBadge>
      </span>
      {log.startedAt ? (
        <span className="text-xs text-muted-foreground">
          {jst(log.startedAt)} 開始{log.finishedAt ? ` · ${jst(log.finishedAt)} 終了` : ""}
        </span>
      ) : null}
      {log.detail ? <span className="text-xs text-muted-foreground">落ちた段: {log.detail}</span> : null}
    </div>
  );
}

function schedule(job: MacJob) {
  const slots = job.def.slots.map(slotLabel);
  if (job.def.intervalSeconds) slots.push(`${Math.round(job.def.intervalSeconds / 60)} 分ごと`);
  if (job.def.runAtLoad) slots.push("ログイン時");
  return slots.join(" / ") || "—";
}

function installedCell(job: MacJob) {
  if (job.installed === "same") return <StatusBadge tone="good">登録済み (定義と一致)</StatusBadge>;
  if (job.installed === "missing") return <StatusBadge tone="neutral">未登録</StatusBadge>;
  return (
    <div className="flex flex-col gap-0.5">
      <span>
        <StatusBadge tone="bad">定義と違う</StatusBadge>
      </span>
      <span className="text-xs text-muted-foreground">この Mac: {(job.installedSlots ?? []).map(slotLabel).join(" / ") || "—"}</span>
    </div>
  );
}

export default function MacSchedulePage() {
  const v = macSchedule();
  if (hasError(v)) {
    return (
      <>
        <PageHeading title="Mac の定期実行" source={`${SCHEDULE_DIR}/*.plist`} />
        <ErrorNote error={v.error} />
      </>
    );
  }
  const runner = v.saturday.overall;
  const others = v.jobs; // 毎朝と土曜の定例は launchd の定義に無い (Claude のスケジュール済みタスク)
  const drift = v.jobs.filter((j) => j.installed === "different").length;
  const audits = v.saturday.audits;
  const staleHours = dailyStaleHours(v.daily.last?.at, Date.now());
  const auditFailed = audits?.results.filter((r) => r.status !== "pass").length ?? 0;

  return (
    <>
      <PageHeading title="Mac の定期実行" source={`${SCHEDULE_DIR}/*.plist + ~/Library/LaunchAgents + ~/Library/Logs/stats47`} />
        {!v.isLaunchdHost ? (
          <Alert>
            <AlertDescription>この端末には launchd の登録フォルダが無い。登録と結果は、定期実行を登録した Mac で開いたときだけ出る。</AlertDescription>
          </Alert>
        ) : null}
        {staleHours !== null ? (
          <Alert variant="destructive">
            <AlertDescription>毎朝の定例が {staleHours} 時間前で止まっている。Claude のアプリが開いているかと、タスク「stats47-daily」の実行履歴を確かめる。</AlertDescription>
          </Alert>
        ) : null}
        <Grid min="sm">
          <StatCard
            label="週次の取得"
            icon={<CalendarClockIcon />}
            value={RESULT[runner.result].label}
            tone={runner.result === "ok" ? "good" : runner.result === "failed" ? "bad" : "neutral"}
            sub={runner.startedAt ? `最後の開始 ${jst(runner.startedAt)}` : "まだ回していない"}
          />
          <StatCard
            label="週次監査"
            icon={<ClipboardCheckIcon />}
            value={audits ? `${audits.results.length - auditFailed} / ${audits.results.length} 通過` : "要約なし"}
            tone={!audits ? "neutral" : auditFailed ? "warn" : "good"}
            sub={audits ? `${audits.day} の回` : undefined}
          />
          <StatCard label="定義と違う登録" icon={<GitCompareIcon />} value={drift} tone={drift ? "bad" : "good"} sub={`定義 ${v.jobs.length} 本`} />
          <StatCard label="定義に無い登録" icon={<PackageXIcon />} value={v.strayInstalled.length} tone={v.strayInstalled.length ? "warn" : "good"} />
        </Grid>

        <Section title="週次の取得 (土曜 07:30)">
          <DataTable columns={["段", "中身", "最後の結果"]}>
            {v.saturday.steps.map((s, i) => (
              <Row key={s.id}>
                <Cell nowrap>
                  {i + 1}. <code className="font-mono text-xs">{s.id}</code>
                </Cell>
                <Cell>{s.label}</Cell>
                <Cell nowrap>{resultCell(s.log)}</Cell>
              </Row>
            ))}
          </DataTable>
          <p className="text-xs text-muted-foreground">
            1 段が落ちても次の段へ進む。ログは <code className="font-mono text-xs">~/Library/Logs/stats47/&lt;段&gt;.log</code>、全体は <code className="font-mono text-xs">weekly-saturday.log</code>。
            Claude のスケジュール済みタスク <code className="font-mono text-xs">stats47-weekly-review-2</code> が起こす。手で回すには <code className="font-mono text-xs">npm run weekly:collect</code>。
          </p>
        </Section>

        <Section title={audits ? `週次監査 (${audits.day})` : "週次監査"}>
          {audits ? (
            <DataTable columns={["監査", "結果", "所要 (分)"]}>
              {audits.results.map((r) => (
                <Row key={r.id}>
                  <Cell>
                    <div>{r.label}</div>
                    <div className="text-xs text-muted-foreground">
                      <code className="font-mono text-xs">{r.id}</code>
                    </div>
                  </Cell>
                  <Cell nowrap>
                    <StatusBadge tone={r.status === "pass" ? "good" : r.status === "timeout" ? "warn" : "bad"}>
                      {r.status === "pass" ? "通過" : r.status === "timeout" ? "時間切れ" : "異常あり"}
                    </StatusBadge>
                  </Cell>
                  <Cell nowrap muted>
                    {r.minutes}
                  </Cell>
                </Row>
              ))}
            </DataTable>
          ) : (
            <p className="text-sm text-muted-foreground">
              まだ要約が無い。<code className="font-mono text-xs">npm run weekly:collect</code> の後か、<code className="font-mono text-xs">npm run weekly:audits</code> を走らせた後に <code className="font-mono text-xs">.local/weekly-audits/&lt;日付&gt;/summary.json</code> ができる。
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            各監査のログは <code className="font-mono text-xs">.local/weekly-audits/&lt;日付&gt;/&lt;監査&gt;.log</code>。異常の中身は週次レビューで読み、バックログカードへ書く。
          </p>
        </Section>

        <Section title="毎日の定期実行 (日次タスク) の段">
          {v.daily.last ? (
            <>
              <p className="text-sm">
                <StatusBadge tone={v.daily.last.ok ? "good" : "bad"}>{v.daily.last.ok ? "最後の回は全段成功" : "最後の回に失敗した段がある"}</StatusBadge>{" "}
                <span className="text-xs text-muted-foreground">
                  {jst(v.daily.last.at)} 開始 · 枠 {v.daily.last.slots.join(" / ") || "—"}
                  {v.daily.last.mode === "manual" ? " (手動)" : ""} · 通知: {v.daily.last.notification || "—"}
                </span>
              </p>
              <DataTable columns={["段", "最後の結果", "回した時刻"]}>
                {v.daily.steps.map((s) => (
                  <Row key={s.id}>
                    <Cell>
                      <div>{s.label}</div>
                      <div className="text-xs text-muted-foreground">
                        <code className="font-mono text-xs">{s.id}</code>
                      </div>
                    </Cell>
                    <Cell nowrap>
                      <StatusBadge tone={s.ok ? "good" : "bad"}>
                        {s.ok ? "成功" : "失敗"}
                        {!s.ok && s.rc !== null ? ` (rc=${s.rc})` : ""}
                      </StatusBadge>
                      {s.detail ? <div className="text-xs text-muted-foreground">{s.detail}</div> : null}
                    </Cell>
                    <Cell nowrap muted>
                      {jst(s.at)}
                    </Cell>
                  </Row>
                ))}
              </DataTable>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              まだ記録が無い。Claude のスケジュール済みタスク <code className="font-mono text-xs">stats47-daily</code> を登録した Mac で、最初の回が終わると出る。
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            毎朝 Claude のスケジュール済みタスク <code className="font-mono text-xs">stats47-daily</code> が起こす (2026-12-03 に launchd の登録をやめた)。1 段が落ちても次の段へ進み、1 回の実行で記録を 1 行 (
            <code className="font-mono text-xs">{DAILY_TASK_RECORD}</code>) と通知を 1 通出す。各段のログは <code className="font-mono text-xs">~/Library/Logs/stats47/&lt;段&gt;.log</code>。
            1 枠だけ手で回すには <code className="font-mono text-xs">bash scripts/scheduled/daily-task.sh --slot morning</code> (表示だけなら <code className="font-mono text-xs">--dry-run</code>)。
          </p>
        </Section>

        <Section title={`定期実行の定義 (${v.jobs.length})`}>
          <DataTable columns={["定期実行", "時刻", "この Mac への登録", "最後の結果"]}>
            {others.map((j) => (
              <Row key={j.file}>
                <Cell>
                  <div className="font-semibold">{j.def.label.replace(/^com\.stats47\./, "")}</div>
                  <div className="text-xs text-muted-foreground">
                    <code className="font-mono text-xs">{j.def.script?.replace(/^.*\/stats47\//, "") ?? j.file}</code>
                  </div>
                </Cell>
                <Cell>{schedule(j)}</Cell>
                <Cell nowrap>{installedCell(j)}</Cell>
                <Cell nowrap>{resultCell(j.log)}</Cell>
              </Row>
            ))}
          </DataTable>
          {v.strayInstalled.length ? (
            <p className="text-xs text-muted-foreground">
              定義に無い登録: {v.strayInstalled.map((f) => <code key={f} className="mr-2 font-mono text-xs">{f}</code>)}
              (リポジトリから消した定義が Mac に残っている可能性がある。旧日次タスクと 2026-11-30 以前の 5 本は <code className="font-mono text-xs">bash scripts/scheduled/daily-task.sh uninstall</code> が外す。ほかは <code className="font-mono text-xs">launchctl bootout gui/$(id -u)/&lt;Label&gt;</code>)
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            時刻は Mac の現地時刻 (日本時間)。定義を変えたら <code className="font-mono text-xs">~/Library/LaunchAgents/</code> へ入れ直す (入れ直さないと旧時刻のまま動く)。
            GitHub Actions の定期実行は <Link href="/ops/workflows" className="font-medium underline-offset-4 hover:underline">
              CI ワークフロー
            </Link>。
          </p>
        </Section>
    </>
  );
}
