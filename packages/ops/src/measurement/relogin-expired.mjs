#!/usr/bin/env node
/**
 * relogin-expired.mjs — 保存済みセッションが切れている取得元だけ、refresh-session.mjs で 1 回入り直す。
 *
 * 2026-11-30 オーナー承認。日次タスク (packages/ops/src/daily-task/daily-task.mjs) の 09:00 の枠の最初の段。
 *   1. session-preflight.mjs の runPreflight で状態を読む (ブラウザを開かない・ネットワークに出ない・cookie の値を読まない)
 *   2. 自動ログインを許可した対象 のうち「切れている」(expired) 取得元だけ、`refresh-session.mjs <取得元>` を 1 回ずつ起動する
 *
 * 守ること:
 *   - 失敗印 (.local/authenticated-measurement/<取得元>.autologin-failed) がある取得元は起動しない。
 *     refresh-session.mjs も blocked で止まるが、ここではブラウザごと起動しない。人が確認して印を消すまで入り直さない
 *   - 有効・期限が近い取得元は起動しない (まだ使える)
 *   - 「確認できない」(unknown) も起動しない。切れている証拠が無いのに毎朝ブラウザを開いてログインを試さないため。
 *     A8 の認証 cookie (JSESSIONID) は期限を持たず、cookie が残っている間は常に unknown になる。
 *     unknown でも試すと決めたら RELOGIN_STATES に足す (1 行)
 *   - 1 取得元が失敗しても次の取得元へ進む。同じ回の中で再試行しない
 *   - ID・パスワードには触れない (資格情報ストアを読むのは refresh-session.mjs だけ)。2 段階認証・CAPTCHA は突破しない
 *
 * Usage: relogin-expired.mjs [--dry-run] [--json] [--root PATH]
 *   --dry-run : 状態と、入り直す取得元を表示するだけ (ブラウザを起動しない)
 *   終了コード: 0 = 入り直しが不要か、試した取得元が全部通った / 1 = 通らなかった取得元がある
 */
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LOCK_ENV, acquireAuthLock } from './auth-lock.mjs';
import { resumeRecovered } from './auth-cli.mjs';
import { runPreflight } from './session-preflight.mjs';
import { STATE_LABELS } from './session-states.mjs';

/** 朝に入り直してよい取得元 (事前確認の取得元の ID = refresh-session.mjs の LOGIN のキー) */
export const RELOGIN_SOURCES = ['a8', 'kdp', 'rakuten', 'x', 'moshimo', 'note'];
/** 入り直しを試す状態 */
export const RELOGIN_STATES = new Set(['expired']);
const REFRESH_SCRIPT = 'packages/ops/src/measurement/refresh-session.mjs';
/** 1 取得元の上限。refresh-session.mjs の画面の待ちは 1 回 60 秒までで、KDP は本棚とレポートの 2 か所を通す */
const REFRESH_TIMEOUT_MS = 10 * 60000;

/**
 * 事前確認の結果から、取得元ごとの扱いを決める純粋関数。
 * action: relogin (入り直す) / blocked (失敗印があり人が要る) / skip (入り直さない)
 * @param {{ sources: Array<{ source: string, state: string, reason?: string }> }} preflight
 */
export function reloginPlan(preflight, sources = RELOGIN_SOURCES) {
  return sources.map((source) => {
    const item = preflight.sources.find((s) => s.source === source);
    if (!item) return { source, state: null, action: 'skip', reason: '事前確認の対象に無い' };
    if (item.state === 'autologin_failed') return { source, state: item.state, action: 'blocked', reason: '失敗印があり、人が確認するまで入り直さない' };
    if (RELOGIN_STATES.has(item.state)) return { source, state: item.state, action: 'relogin', reason: item.reason ?? null };
    return { source, state: item.state, action: 'skip', reason: item.reason ?? null };
  });
}

/** refresh-session.mjs を 1 取得元で 1 回起動し、最後に出した JSON の行 (status・reason) を読む */
function refreshOnce(root, source, exec) {
  let out = '';
  try {
    out = String(exec(process.execPath, [join(root, REFRESH_SCRIPT), source],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], timeout: REFRESH_TIMEOUT_MS }));
  } catch (error) {
    // 通らなかったときは終了コード 1 で、結果の行は標準出力に出ている
    out = String(error?.stdout ?? '');
    if (!out.trim()) return { status: 'error', detail: String(error?.message ?? error).split('\n')[0].slice(0, 160) };
  }
  const line = out.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('{')).at(-1);
  try {
    const result = JSON.parse(line ?? '');
    return { status: String(result.status), detail: result.reason ?? null };
  } catch {
    return { status: 'error', detail: 'refresh-session.mjs の結果の行を読めなかった' };
  }
}

/**
 * 切れている取得元だけを 1 回ずつ入り直す。
 * @param {{ root: string, preflight?: ReturnType<typeof runPreflight>, sources?: string[], exec?: Function, dryRun?: boolean }} options  preflight・exec はテスト用
 */
export function reloginExpired({ root, preflight = runPreflight({ root }), sources = RELOGIN_SOURCES, exec = execFileSync, dryRun = false }) {
  /** @type {Array<{ source: string, state: string | null, action: string, reason: string | null, status?: string, detail?: string | null }>} */
  const results = reloginPlan(preflight, sources).map((item) => (
    item.action === 'relogin' && !dryRun ? { ...item, ...refreshOnce(root, item.source, exec) } : item));
  return { dryRun, results, ok: results.every((r) => r.action !== 'relogin' || dryRun || r.status === 'ok') };
}

const ACTION_LABELS = { relogin: '入り直す', blocked: '入り直さない (失敗印)', skip: '入り直さない' };

export function formatRelogin({ dryRun, results }) {
  return results.map((r) => {
    const state = r.state ? (STATE_LABELS[r.state] ?? r.state) : '—';
    const outcome = r.action === 'relogin' && !dryRun ? ` → ${r.status}${r.detail ? ` (${r.detail})` : ''}` : '';
    return `${r.source}: ${state} — ${ACTION_LABELS[r.action]}${outcome}`;
  }).join('\n');
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const option = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
  const known = new Set(['--dry-run', '--json', '--root']);
  const unknown = args.filter((a, i) => a.startsWith('--') ? !known.has(a) : args[i - 1] !== '--root');
  if (args.includes('--help') || unknown.length) {
    console.log('Usage: relogin-expired.mjs [--dry-run] [--json] [--root PATH]');
    process.exit(args.includes('--help') ? 0 : 2);
  }
  const root = resolve(option('--root') ?? fileURLToPath(new URL('../../../../', import.meta.url)));
  const release = acquireAuthLock(root);
  if (!release) { console.log('別の認証の処理が動いているので、入り直しは試さない'); process.exit(0); }
  process.env[LOCK_ENV] = '1';
  process.on('exit', release);
  const dryRun = args.includes('--dry-run');
  const outcome = reloginExpired({ root, dryRun });
  if (!dryRun && !resumeRecovered(root, outcome.results.filter(r => r.status === 'ok').map(r => r.source))) outcome.ok = false;
  console.log(args.includes('--json') ? JSON.stringify(outcome, null, 2) : formatRelogin(outcome));
  process.exit(outcome.ok ? 0 : 1);
}
