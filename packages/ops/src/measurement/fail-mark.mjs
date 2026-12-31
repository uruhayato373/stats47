/**
 * fail-mark.mjs — 自動ログインの失敗印 (`.local/authenticated-measurement/<取得元>.autologin-failed`) の読み書きと解除の条件。
 *
 * 印がある間、refresh-session.mjs は自動で ID/PW を送らない (アカウントロックの防止)。印が消えるのは次の 2 つだけ:
 *   1. 本人が `--wait-human` で入り直し、ログインできたと確かめられたとき (refresh-session.mjs)
 *   2. 印より後の実際の取得が、印と同じ範囲まで成功したとき (releaseFailMarks)
 * 印の一括削除はしない。時間の経過だけでも消さない。
 *
 * 形: `<ISO 時刻> <状態> [cause=…] [scope=…]` の 1 行。cause・scope の無い古い印も読む。ID・PW・URL の引数は書かない。
 */
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { recordAuthEvent } from './auth-events.mjs';
import { MEASUREMENT_SCOPES } from './session-states.mjs';

const DIR = '.local/authenticated-measurement';
const LEGACY_CAUSES = { login_failed: 'auth_failed', human_required: 'human_2fa', account_mismatch: 'account_mismatch', undetermined: 'ui_changed' };

export const failMarkPath = (root, source) => join(root, DIR, `${source}.autologin-failed`);
/** 印が止めている範囲。note の通常のログイン失敗は login を明示し、売上再確認と分ける */
export const scopeOf = (source) => (MEASUREMENT_SCOPES[source]?.revenue ? 'revenue' : 'login');

export function writeFailMark(root, source, { status, cause = null, scope = scopeOf(source), now = Date.now() }) {
  mkdirSync(join(root, DIR), { recursive: true, mode: 0o700 });
  const resolved = cause ?? LEGACY_CAUSES[status] ?? 'auth_failed';
  writeFileSync(failMarkPath(root, source), `${new Date(now).toISOString()} ${status} cause=${resolved} scope=${scope}\n`, { mode: 0o600 });
  recordAuthEvent(root, { source, kind: 'mark-set', outcome: resolved, at: new Date(now).toISOString() });
}

/** @returns {{ at: string, status: string | null, cause: string, scope: string } | null} */
export function readFailMark(root, source) {
  const path = failMarkPath(root, source);
  if (!existsSync(path)) return null;
  const [time, status, ...rest] = readFileSync(path, 'utf8').trim().split(/\s+/);
  const option = (key) => rest.find((t) => t.startsWith(`${key}=`))?.slice(key.length + 1);
  const dated = Number.isFinite(Date.parse(time));
  return { at: dated ? new Date(time).toISOString() : statSync(path).mtime.toISOString(), status: dated ? status ?? null : null,
    cause: option('cause') ?? (dated ? LEGACY_CAUSES[status] : null) ?? 'auth_failed', scope: option('scope') ?? scopeOf(source) };
}

/** 画面に出す解除の条件 */
export function releaseCondition(mark) {
  return mark.scope === 'revenue'
    ? '本人がパスワードの再確認を通すか、印より後の取得で売上まで読めること'
    : '本人が入り直すか、印より後の実際の取得が成功すること';
}

/**
 * 実際の取得の結果で印を消してよいか。取得は同じ専用プロファイルのセッションを使い、口座・サイトの照合を通らないと pass にならない。
 * @param {{ at: string, scope: string }} mark
 * @param {any} item 台帳 revenue.authenticated の取得元の行
 * @returns {{ ok: boolean, reason: string }}
 */
export function canRelease(mark, item) {
  if (!item || !(Date.parse(item.observedAt) > Date.parse(mark.at))) return { ok: false, reason: '印より後の取得がまだ無い' };
  if (item.status !== 'pass') return { ok: false, reason: `印より後の取得が失敗している (${item.code ?? '理由の記録なし'})` };
  if (mark.scope === 'revenue' && item.quality?.revenueStatus !== 'pass') {
    return { ok: false, reason: `取得は成功しているが、売上は読めていない (${item.quality?.revenueStatus ?? '記録なし'})` };
  }
  return { ok: true, reason: '印より後の取得が、印と同じ範囲まで成功した' };
}

/** 条件を満たした印だけを消す。満たさない印は理由を返して残す */
export function releaseFailMarks(root, measurement, sources = (measurement?.sources ?? []).map((s) => s.source)) {
  return sources.flatMap((source) => {
    const mark = readFailMark(root, source);
    if (!mark) return [];
    const verdict = canRelease(mark, measurement?.sources?.find((s) => s.source === source));
    if (verdict.ok) {
      rmSync(failMarkPath(root, source), { force: true });
      recordAuthEvent(root, { source, kind: 'mark-cleared', outcome: 'ok', by: 'collection' });
    }
    return [{ source, released: verdict.ok, reason: verdict.reason, markAt: mark.at }];
  });
}
