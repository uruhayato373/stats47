import "server-only";

import { NOTIFY_FILE } from "@stats47/ops/measurement/auth-notify.mjs";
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
  schedule: string;
  writes: boolean;
  jobs: string[];
  stoppedJobs: string[];
  owner: string;
  api: { use: string; note: string; url: string | null };
  cards: string[];
}
interface Metrics {
  days: number;
  sources: Record<string, { attempts: number; passes: number; successRate: number | null; authFailures: number; missingDays: number | null; recoveryDays: number | null }>;
  autoRecovery: { tried: number; ok: number } | null;
  manualLogins: number | null;
  preflightMisjudged: number | null;
  recurrences: number;
  loginCards: number | null;
}
export interface AuthStatus {
  generatedAt: string;
  services: AuthService[];
  metrics: Metrics;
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
export type AuthStatusView = { ran: false } | { ran: true; status: AuthStatus; rows: AuthServiceView[] };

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
      lastSuccessJst: jst(s.lastSuccessAt),
      expiresJst: jst(s.expiresAt),
      markedJst: jst(s.markedAt),
      notifiedJst: jst(notified[s.id]?.at),
    }));
    return { ran: true, status, rows };
  });
}
