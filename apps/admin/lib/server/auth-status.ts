import "server-only";

import { NOTIFY_FILE } from "@stats47/ops/measurement/auth-notify.mjs";
import { metricLines, metricRows } from "@stats47/ops/measurement/auth-metrics.mjs";
import { AUTH_STATES, PREFLIGHT_FILE, formatJst } from "@stats47/ops/measurement/session-states.mjs";
import { fileExists, readJson, wrap } from "./state-io";

/**
 * 認証の状態 (読み取り専用)。書き手は毎朝の `session-preflight.mjs --write` で、cookie の期限・失敗印・実際の取得の成否・
 * 棚卸しの台帳を合わせた結果 (packages/ops/src/measurement/auth-status.mjs) を PREFLIGHT_FILE の auth に置く。
 * 管理画面はブラウザもプロファイルも開かず、コマンドも実行しない。
 */
export interface AuthService {
  id: string;
  label: string;
  status: "active" | "paused" | "retired" | "unused";
  purpose: string;
  method: string;
  state: string;
  /** 記録が目安より古い (API・鍵のサービス。認証の失敗とは限らない) */
  stale?: boolean;
  stateLabel: string;
  who: "none" | "auto" | "wait" | "owner";
  reason: string;
  /** 何を見て決めたか。expiry は cookie の期限だけで、実際に開いた結果ではない */
  basis?: "actual" | "expiry" | "record" | null;
  /** 最後に成功した時刻が日付だけの記録か */
  successIsDate?: boolean;
  /** 取得元の中で成否を別に持つ範囲 (note の閲覧数と売上) */
  scopes?: { id: string; label: string; ok: boolean | null; code: string | null; lastSuccessAt: string | null }[];
  /** 取得はできたのに収益の台帳へ書けなかった */
  ledgerFailed?: boolean;
  causeLabel: string | null;
  markedAt: string | null;
  release: string | null;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  expiresAt: string | null;
  daysLeft: number | null;
  expiryNote: string;
  consecutiveFailures: number | null;
  autoRecover: boolean;
  autoPaused: boolean;
  lastAuto: { at: string; outcome: string } | null;
  recovery: string | null;
  human: string;
  /** コマンドで直せないサービスの、本人の手順と完了の確かめ方 */
  fix?: string | null;
  schedule: string;
  writes: boolean;
  jobs: string[];
  stoppedJobs: string[];
  owner: string;
  api: { use: string; note: string; url: string | null };
  cards: string[];
}
/** ログインではない止まり方 (取得が動いていない・記録の反映が途中で止まった) */
export interface AuthAlert {
  id: string;
  label: string;
  causeLabel: string;
  reason: string;
  recovery: string;
  stoppedJobs: string[];
}
type Metrics = Parameters<typeof metricRows>[0];
export interface AuthStatus {
  generatedAt: string;
  services: AuthService[];
  metrics: Metrics;
  alerts?: AuthAlert[];
  lists: {
    owner: string[];
    beforeWeekly: string[];
    stoppedJobs: { service: string; label: string; job: string }[];
    autoFailed: string[];
    mismatches: { service: string; label: string; text: string }[];
  };
}
export type AuthServiceView = AuthService & {
  tone: "good" | "warn" | "bad" | "neutral";
  lastCheckedJst: string | null;
  lastSuccessJst: string | null;
  expiresJst: string | null;
  markedJst: string | null;
  notifiedJst: string | null;
};
export type AuthStatusView = { ran: false } | {
      ran: true;
      status: AuthStatus;
      rows: AuthServiceView[];
      alerts: AuthAlert[];
      /** 毎朝の確認が 26 時間より前で止まっている。下の状態は古い */
      staleHours: number | null;
      nextDailyJst: string;
      nextWeeklyJst: string;
      metrics: { days: number; rows: ReturnType<typeof metricRows>; lines: ReturnType<typeof metricLines>; since: { label: string; date: string | null }[] } | null;
    };

/** 毎朝 9 時の定例が 1 回抜けたと言える時間 */
export const DAILY_STALE_HOURS = 26;
const HOUR_MS = 3600000;
/** 次の時刻 (日本時間)。weekday を渡すとその曜日 (6 = 土曜) */
export function nextRunJst(now: number, hour: number, minute: number, weekday: number | null = null): string {
  const jstNow = new Date(now + 9 * HOUR_MS);
  for (let d = 0; ; d++) {
    const at = Date.UTC(jstNow.getUTCFullYear(), jstNow.getUTCMonth(), jstNow.getUTCDate() + d, hour, minute) - 9 * HOUR_MS;
    if (at > now && (weekday === null || new Date(at + 9 * HOUR_MS).getUTCDay() === weekday)) return formatJst(new Date(at).toISOString()) as string;
  }
}
/** 毎朝の定例が抜けていれば、止まってからの時間。動いていれば null */
export function dailyStaleHours(lastAt: string | null | undefined, now: number): number | null {
  const hours = lastAt ? (now - Date.parse(lastAt)) / HOUR_MS : Number.NaN;
  return hours > DAILY_STALE_HOURS ? Math.floor(hours) : null;
}

const jst = (iso: string | null | undefined) => (iso ? (formatJst(iso) as string) : null);
const TONE = { owner: "bad", auto: "warn", wait: "warn", none: "neutral" } as const;

export function authStatus() {
  return wrap((): AuthStatusView => {
    const file = PREFLIGHT_FILE as string;
    const status = fileExists(file) ? readJson<{ auth?: AuthStatus }>(file).auth : undefined;
    if (!status) return { ran: false };
    if (!Array.isArray(status.services)) throw new Error(`${file} の auth.services が配列でない`);
    let notified: Record<string, { at: string }> = {};
    try {
      if (fileExists(NOTIFY_FILE)) notified = readJson<typeof notified>(NOTIFY_FILE);
    } catch {
      // 壊れた控えは「通知の記録なし」として出す。状態の表示は止めない
    }
    const known = AUTH_STATES as Record<string, { label: string }>;
    const rows = status.services.map((s): AuthServiceView => ({
      ...s,
      stateLabel: known[s.state]?.label ?? "確認できない",
      tone: s.state === "expiring" ? "warn" : s.state === "valid" ? "good" : s.stale ? "warn" : TONE[s.who] ?? "neutral",
      lastCheckedJst: jst(s.lastCheckedAt),
      lastSuccessJst: s.successIsDate ? (jst(s.lastSuccessAt)?.slice(0, 10) ?? null) : jst(s.lastSuccessAt),
      expiresJst: jst(s.expiresAt),
      markedJst: jst(s.markedAt),
      notifiedJst: jst(notified[s.id]?.at),
    }));
    const m = status.metrics;
    const now = Date.now();
    return {
      ran: true,
      status,
      rows,
      alerts: status.alerts ?? [],
      staleHours: dailyStaleHours(status.generatedAt, now),
      nextDailyJst: nextRunJst(now, 9, 0),
      nextWeeklyJst: nextRunJst(now, 7, 30, 6),
      // 範囲を分ける前の古い形の記録は、成績だけを出さない (翌朝の確認で新しい形になる)
      metrics: m?.scopes
        ? {
            days: m.days,
            rows: metricRows(m),
            lines: metricLines(m),
            since: [
              { label: "ログイン", date: jst(m.eventsSince)?.slice(0, 10) ?? null },
              { label: "保存と反映", date: jst(m.stagesSince)?.slice(0, 10) ?? null },
              { label: "通知", date: jst(m.noticesSince)?.slice(0, 10) ?? null },
              { label: "毎朝の定例", date: jst(m.daily?.since)?.slice(0, 10) ?? null },
            ],
          }
        : null,
    };
  });
}
