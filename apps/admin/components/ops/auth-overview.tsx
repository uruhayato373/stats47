import { ClockIcon, ShieldAlertIcon, TimerIcon, UserRoundIcon } from "lucide-react";
import Link from "next/link";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@stats47/components";

import { Cell, DataTable, PanelCard, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { CopyCommand } from "@/components/ops/copy-command";
import { Freshness } from "@/components/ops/primitives";
import type { AuthServiceView, AuthStatus } from "@/lib/server/auth-status";

/** /ops/auth の上半分。オーナーが「何を・どの順に直すか」だけを先に読めるようにする */
const USE_LABEL = { active: "使用中", paused: "休止", retired: "撤退", unused: "未使用" } as const;
const METHOD_LABEL: Record<string, string> = {
  browser: "ブラウザのログイン", "browser-native": "素の Chrome のログイン", "service-account": "サービスアカウント", oauth: "OAuth のトークン",
  "api-key": "API の鍵", webhook: "Webhook", cli: "CLI のログイン", app: "アプリのログイン", none: "なし",
};
const API_LABEL: Record<string, string> = { "in-use": "API を使用中", none: "公式の API なし", paid: "有料の API", candidate: "API は候補", unknown: "未確認" };
const num = (v: number | null, unit = "") => (v === null ? "記録なし" : `${Number.isInteger(v) ? v : v.toFixed(1)}${unit}`);

function OwnerCard({ r, weekly }: { r: AuthServiceView; weekly: boolean }) {
  return (
    <PanelCard title={r.label} icon={<UserRoundIcon />} description={weekly ? "次の土曜の取得までに対応する" : undefined}>
      <Stack gap="sm">
        <span><StatusBadge tone={r.tone}>{r.causeLabel ?? r.stateLabel}</StatusBadge></span>
        <p className="m-0 text-sm">止まる業務: {r.stoppedJobs.join("、") || "なし"}</p>
        <p className="m-0 text-xs text-muted-foreground">
          {r.reason}
          {r.markedJst ? ` (${r.markedJst} から停止)` : ""}
          {r.release ? `。解除の条件: ${r.release}` : ""}
        </p>
        {r.recovery ? <CopyCommand command={r.recovery} label={r.label} /> : <p className="m-0 text-sm">{r.human}</p>}
      </Stack>
    </PanelCard>
  );
}

/** 1 サービス 1 行。押すと内容が開く (表の列に入れると、携帯の幅で文が切れる) */
function ServiceRow({ r }: { r: AuthServiceView }) {
  return (
    <AccordionItem value={r.id}>
      <AccordionTrigger className="px-3">
        <span className="flex flex-wrap items-center gap-2">
        <span>{r.label}{r.status === "paused" ? " (休止)" : ""}</span>
        <StatusBadge tone={r.tone} title={r.reason}>{r.stateLabel}</StatusBadge>
        <span className="text-xs font-normal text-muted-foreground">
          最後に取得できた {r.lastSuccessJst ?? "記録なし"}{r.consecutiveFailures ? `・続けて失敗 ${r.consecutiveFailures} 回` : ""}
        </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="px-3">
      <Stack gap="sm" className="text-xs text-muted-foreground">
        <span>判定の理由: {r.reason}。最後に確かめた時刻: {r.lastCheckedJst ?? "記録なし"}</span>
        <span>用途: {r.purpose}</span>
        <span>認証: {METHOD_LABEL[r.method] ?? r.method}。期限: {r.expiresJst ? `${r.expiresJst} (残り ${r.daysLeft} 日)。` : "読めない。"}{r.expiryNote}</span>
        <span>自動の復旧: {r.autoPaused ? "失敗の印があるので止めている" : r.autoRecover ? "できる" : "できない"}{r.lastAuto ? ` (前回 ${r.lastAuto.outcome === "ok" ? "成功" : "失敗"})` : " (前回の記録なし)"}</span>
        <span>本人の対応: {r.human}</span>
        {r.jobs.length > 0 ? <span>関わる業務: {r.jobs.join("、")}</span> : null}
        <span>定期: {r.schedule}。担当: {r.owner}</span>
        <span>{API_LABEL[r.api.use] ?? r.api.use}: {r.api.note}{r.api.url ? <> <a className="underline" href={r.api.url} target="_blank" rel="noreferrer">公式</a></> : null}</span>
        <span>通知: {r.notifiedJst ? `${r.notifiedJst} に Mac で通知` : "未通知"}</span>
        {r.cards.length > 0 ? <span>カード: {r.cards.map((id) => <Link key={id} className="mr-2 underline" href={`/plan/backlog?id=${id}`}>{id}</Link>)}</span> : null}
        {r.recovery && r.who !== "owner" ? <CopyCommand command={r.recovery} label={r.label} /> : null}
        {r.writes ? <span>投稿・申請・出品は、復旧しても自動では再実行しない。</span> : null}
      </Stack>
      </AccordionContent>
    </AccordionItem>
  );
}

export function AuthOverview({ status, rows }: { status: AuthStatus; rows: AuthServiceView[] }) {
  const { lists, metrics } = status;
  const owner = rows.filter((r) => lists.owner.includes(r.id));
  const live = rows.filter((r) => r.status === "active" || r.status === "paused");
  const closed = rows.filter((r) => !live.includes(r));
  const name = (id: string) => rows.find((r) => r.id === id)?.label ?? id;
  return (
    <>
      <Grid min="sm">
        <StatCard label="本人の対応が要る" icon={<UserRoundIcon />} value={lists.owner.length} tone={lists.owner.length > 0 ? "warn" : "good"} />
        <StatCard label="次の土曜までに要る" icon={<TimerIcon />} value={lists.beforeWeekly.length} tone={lists.beforeWeekly.length > 0 ? "warn" : "good"} />
        <StatCard label="止まっている業務" icon={<ShieldAlertIcon />} value={lists.stoppedJobs.length} tone={lists.stoppedJobs.length > 0 ? "warn" : "good"} />
        <StatCard label="確認した時刻" icon={<ClockIcon />} value={<Freshness iso={status.generatedAt} />} />
      </Grid>

      <Section title="今すぐ本人が対応する" count={owner.length} note="ターミナルで実行すると、ログイン・確認・失敗した計測の取り直しまで続く。この画面からコマンドは実行しない。">
        {owner.length > 0 ? <Grid min="lg">{owner.map((r) => <OwnerCard key={r.id} r={r} weekly={lists.beforeWeekly.includes(r.id)} />)}</Grid> : <p className="m-0 text-sm">なし</p>}
        {owner.length > 1 ? <CopyCommand command="npm run auth:recover -- --required" label="土曜の取得に要る全部" /> : null}
      </Section>

      <Section title="食い違いと自動復旧の失敗" count={lists.mismatches.length + lists.autoFailed.length}>
        {lists.mismatches.length + lists.autoFailed.length > 0 ? (
          <ul className="m-0 list-disc pl-5 text-sm">
            {lists.mismatches.map((m) => <li key={m.service + m.text}>{m.label}: {m.text}</li>)}
            {lists.autoFailed.map((id) => <li key={id}>{name(id)}: 自動の入り直しが失敗した</li>)}
          </ul>
        ) : <p className="m-0 text-sm">なし</p>}
      </Section>

      <Section title="サービスごとの状態" count={live.length}
        note={`状態は毎朝 9 時ごろの確認の結果。「確認できない」は、期限も取得の記録も読めないもので、有効とは扱わない。使っていないもの: ${closed.map((r) => `${r.label} (${USE_LABEL[r.status]})`).join("、") || "なし"}`}>
        <Accordion multiple className="border border-border">{live.map((r) => <ServiceRow key={r.id} r={r} />)}</Accordion>
      </Section>

      <Section title={`取得の成績 (直近 ${metrics.days} 日)`}
        note={`自動の入り直し ${metrics.autoRecovery ? `${metrics.autoRecovery.ok}/${metrics.autoRecovery.tried} 回` : "記録なし"}・本人のログイン ${num(metrics.manualLogins, " 回")}・事前の確認が外れた ${num(metrics.preflightMisjudged, " 回")}・同じ取得元での再発 ${metrics.recurrences} 回・ログイン待ちのカード ${num(metrics.loginCards, " 枚")}`}>
        <DataTable columns={["取得元", "成功 / 試行", "認証の失敗", "欠測の日数", "復旧まで (平均)"]}>
          {Object.entries(metrics.sources).map(([id, s]) => (
            <Row key={id}>
              <Cell nowrap>{rows.find((r) => r.id === id || r.id === `${id}-ui`)?.label ?? id}</Cell>
              <Cell nowrap>{s.passes} / {s.attempts}{s.successRate === null ? "" : ` (${Math.round(s.successRate * 100)}%)`}</Cell>
              <Cell nowrap>{s.authFailures} 回</Cell>
              <Cell nowrap>{num(s.missingDays, " 日")}</Cell>
              <Cell nowrap>{num(s.recoveryDays, " 日")}</Cell>
            </Row>
          ))}
        </DataTable>
      </Section>
    </>
  );
}
