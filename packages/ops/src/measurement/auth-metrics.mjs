/**
 * auth-metrics.mjs — 認証に関わる成績を、記録の履歴から数える (純粋関数 + git の履歴の読み取り)。
 *
 * 取得の成否は台帳 revenue.authenticated (data/authenticated/latest.json) の git の履歴、ログインと失敗印は
 * auth-events.mjs の記録から数える。記録が無いものは null (画面では「記録なし」) で、0 や成功にしない。
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { datasetPath } from '../../../../config/datasets.mjs';
import { MEASUREMENT_SCOPES } from './session-states.mjs';

/** 認証が原因の失敗。報告の欠け・通信・保管の失敗は含めない */
export const AUTH_CODES = new Set(['auth_required', 'session_missing', 'account_mismatch', 'permission_denied', 'human_2fa', 'captcha', 'verification_required']);
const DAY_MS = 86400000;
/** 取得は週 1 回。成功の間隔がこれを超えた分だけを欠測の日数に数える */
const CADENCE_DAYS = 7;
/** Mac だけで取得するようになった日。それより前は CI の取得で、条件が違う */
export const MAC_COLLECTION_SINCE = '2026-10-19T00:00:00+09:00';

/**
 * 取得の試行を取得元ごとに古い順へ並べる。同じ試行が続きの版に残っていても 1 回に数える。
 * @param {any[]} snapshots latest.json の各版
 * @returns {Record<string, Array<{ at: string, ok: boolean, code: string | null, revenueStatus: string | null }>>}
 */
export function attemptsBySource(snapshots) {
  const seen = new Map();
  for (const snapshot of snapshots) {
    for (const s of snapshot?.sources ?? []) {
      if (!Number.isFinite(Date.parse(s.observedAt))) continue;
      seen.set(`${s.source} ${s.observedAt}`, { source: s.source, at: s.observedAt, ok: s.status === 'pass', code: s.code ?? null, revenueStatus: s.quality?.revenueStatus ?? null });
    }
  }
  /** @type {Record<string, any[]>} */
  const out = {};
  for (const { source, ...row } of [...seen.values()].sort((a, b) => a.at.localeCompare(b.at))) (out[source] ??= []).push(row);
  return out;
}

/**
 * 取得元の中の範囲 (note の売上) だけの試行。値の項目が記録に現れてからを数え、取得そのものが落ちて読めなかった回は、その理由で失敗にする。
 * @param {Array<{ at: string, ok: boolean, code: string | null, revenueStatus: string | null }>} attempts
 */
export function scopeAttempts(attempts = []) {
  const from = attempts.findIndex((a) => a.revenueStatus !== null);
  return from < 0 ? [] : attempts.slice(from).map((a) => ({ at: a.at, ok: a.revenueStatus === 'pass', code: a.revenueStatus === 'pass' ? null : a.revenueStatus ?? a.code ?? 'collection_failed' }));
}

/** git の履歴から latest.json の各版を読む。反映前の版も見えるよう origin/develop を優先する */
export function readMeasurementHistory(root, { exec = execFileSync, limit = 200, clone = join(homedir(), 'stats47-measurement') } = {}) {
  const file = datasetPath('revenue.authenticated');
  const git = (...args) => String(exec('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }));
  const versions = [];
  for (const ref of ['origin/develop', 'HEAD']) {
    try {
      for (const sha of git('log', '-n', String(limit), '--format=%H', ref, '--', file).split('\n').filter(Boolean)) {
        try { versions.push(JSON.parse(git('show', `${sha}:${file}`))); } catch { /* 読めない版は飛ばす */ }
      }
      break;
    } catch { /* ref が無ければ次 */ }
  }
  // 取得の直後は、定期実行専用の clone の記録が最も新しい (この作業フォルダにはまだ来ていない)
  for (const dir of [root, clone]) try { versions.push(JSON.parse(readFileSync(join(dir, file), 'utf8'))); } catch { /* 無ければ履歴だけ */ }
  return versions;
}

/** いまの記録 (取得元ごとの最新の試行) を、読めた版の中で最も新しいものから選ぶ */
export function latestMeasurement(snapshots) {
  return snapshots.filter((s) => Number.isFinite(Date.parse(s?.generatedAt))).sort((a, b) => a.generatedAt.localeCompare(b.generatedAt)).at(-1) ?? null;
}

function sourceMetrics(attempts, now) {
  const authFailures = attempts.filter((a) => AUTH_CODES.has(a.code));
  const passes = attempts.filter((a) => a.ok);
  let missing = 0;
  const gap = (from, to) => Math.max(0, Math.floor((to - from) / DAY_MS) - CADENCE_DAYS);
  for (let i = 1; i < passes.length; i++) missing += gap(Date.parse(passes[i - 1].at), Date.parse(passes[i].at));
  if (passes.length) missing += gap(Date.parse(passes.at(-1).at), now);
  // 認証の失敗が始まってから、次に成功するまで
  const recoveries = [];
  let brokenAt = null;
  for (const a of attempts) {
    if (a.ok && brokenAt !== null) { recoveries.push((Date.parse(a.at) - brokenAt) / DAY_MS); brokenAt = null; }
    else if (AUTH_CODES.has(a.code) && brokenAt === null) brokenAt = Date.parse(a.at);
  }
  const trailing = [...attempts].reverse().findIndex((a) => a.ok);
  return {
    attempts: attempts.length, passes: passes.length, authFailures: authFailures.length,
    successRate: attempts.length ? passes.length / attempts.length : null,
    lastSuccessAt: passes.at(-1)?.at ?? null, lastAttemptAt: attempts.at(-1)?.at ?? null, lastCode: attempts.at(-1)?.code ?? null,
    consecutiveFailures: trailing < 0 ? attempts.length : trailing,
    missingDays: passes.length ? missing : null,
    incidents: recoveries.length + (brokenAt !== null ? 1 : 0),
    recoveryDays: recoveries.length ? recoveries.reduce((a, b) => a + b, 0) / recoveries.length : null,
  };
}

/** 自動の入り直しを試した出来事。送る前に止めた回 (未登録・停止中・鍵待ち) は試行に数えない */
const AUTO_FAILED = new Set(['auth_failed', 'login_failed', 'ui_changed', 'human_2fa', 'human_required', 'captcha', 'undetermined', 'account_mismatch']);
const isAutoLogin = (e) => e.kind === 'login' && (e.by === 'credential-store' || (e.by === 'auto' && AUTO_FAILED.has(e.outcome)));
const isHumanLogin = (e) => e.kind === 'login' && e.by === 'human' && e.outcome === 'ok';

/** 毎朝の定例が回った日。1 日に何度回しても 1 日に数える */
function dailyRuns(records, from, until) {
  const day = (at) => new Date(Date.parse(at) + 9 * 3600000).toISOString().slice(0, 10);
  const all = records.filter((r) => Number.isFinite(Date.parse(r?.at)) && r.mode !== 'manual');
  if (!all.length) return null;
  const start = Math.max(from, Date.parse(`${day(all[0].at)}T00:00:00+09:00`));
  const inside = all.filter((r) => Date.parse(r.at) >= start && Date.parse(r.at) < until);
  const ran = new Set(inside.map((r) => day(r.at)));
  const failed = new Set(inside.filter((r) => r.ok !== true).map((r) => day(r.at)));
  // 今日の分は、まだ時刻が来ていないことがあるので、回っていれば数え、回っていなければ数えない
  const today = day(new Date(until).toISOString());
  let expected = 0;
  for (let t = start; t < until; t += DAY_MS) { const d = day(new Date(t).toISOString()); if (d !== today || ran.has(d)) expected++; }
  return { expected, ran: ran.size, ok: ran.size - [...failed].length, since: all[0].at, lastAt: all.at(-1).at };
}

/**
 * @param {{ snapshots: any[], events?: any[], dailyRecords?: any[] | null, loginCards?: number | null, now?: number, days?: number, from?: number, until?: number }} input
 *   days は数える期間。from・until を渡すと、その間だけを数える (施策の前後の比較)
 */
export function authMetrics({ snapshots, events = [], dailyRecords = null, loginCards = null, now = Date.now(), days = 90, from = undefined, until = now }) {
  // CI で取っていたころの成績を混ぜない
  const start = Math.max(from ?? now - days * DAY_MS, Date.parse(MAC_COLLECTION_SINCE));
  const inWindow = (at) => Date.parse(at) >= start && Date.parse(at) < until + 1;
  const bySource = attemptsBySource(snapshots);
  const windowed = (attempts) => sourceMetrics(attempts.filter((a) => inWindow(a.at)), until);
  const recent = events.filter((e) => inWindow(e.at));
  const has = recent.length > 0;
  const ratio = (rows) => ({ tried: rows.length, ok: rows.filter((e) => e.outcome === 'ok').length });
  const sources = Object.fromEntries(Object.entries(bySource).map(([source, attempts]) => {
    const own = recent.filter((e) => e.source === source);
    return [source, { ...windowed(attempts), autoRecovery: own.length ? ratio(own.filter(isAutoLogin)) : null, manualLogins: own.length ? own.filter(isHumanLogin).length : null }];
  }));
  /** @type {Record<string, { revenue: ReturnType<typeof sourceMetrics> }>} */
  const scopes = Object.fromEntries(Object.keys(MEASUREMENT_SCOPES).filter((source) => bySource[source]).map((source) => [source, { revenue: windowed(scopeAttempts(bySource[source])) }]));
  // 直前の 7 日に「入れる」と確かめたのに、取得で認証を拒まれた数
  let misjudged = 0;
  for (const [source, attempts] of Object.entries(bySource)) {
    for (const a of attempts) {
      if (!inWindow(a.at) || !AUTH_CODES.has(a.code)) continue;
      const before = recent.filter((e) => e.source === source && e.kind === 'verify' && Date.parse(e.at) < Date.parse(a.at) && Date.parse(a.at) - Date.parse(e.at) <= 7 * DAY_MS).at(-1);
      if (before?.outcome === 'ok') misjudged++;
    }
  }
  // 段と通知の記録は 2026-12-18 から。始まっていなければ null
  const stages = recent.filter((e) => e.kind === 'stage');
  const runs = new Set(stages.map((e) => e.runId));
  const failedRuns = (ids) => new Set(stages.filter((e) => ids.includes(e.scope) && e.outcome !== 'ok').map((e) => e.runId)).size;
  const notices = recent.filter((e) => e.kind === 'notify');
  return {
    days: Math.max(0, Math.round((until - start) / DAY_MS)), from: new Date(start).toISOString(), sources, scopes,
    autoRecovery: has ? ratio(recent.filter(isAutoLogin)) : null,
    manualLogins: has ? recent.filter(isHumanLogin).length : null,
    preflightMisjudged: has ? misjudged : null,
    recurrences: Object.values(sources).reduce((sum, s) => sum + Math.max(0, s.incidents - 1), 0),
    runs: runs.size ? { total: runs.size, saveFailed: failedRuns(['summarize', 'ledger']), publishFailed: failedRuns(['commit', 'push']), noticeFailed: failedRuns(['notice']) } : null,
    vaultFailures: recent.some((e) => e.kind === 'vault') ? recent.filter((e) => e.kind === 'vault' && e.outcome !== 'ok').length : null,
    notices: notices.length ? { total: notices.length, failed: notices.filter((e) => e.outcome !== 'ok').length } : null,
    daily: dailyRecords ? dailyRuns(dailyRecords, start, until) : null,
    loginCards, eventsSince: events[0]?.at ?? null,
    stagesSince: events.find((e) => e.kind === 'stage')?.at ?? null, noticesSince: events.find((e) => e.kind === 'notify')?.at ?? null,
  };
}

const pct = (v) => (v == null ? '記録なし' : `${Math.round(v * 100)}%`);
const num = (v, unit = '') => (v == null ? '記録なし' : `${Number.isInteger(v) ? v : v.toFixed(1)}${unit}`);
const of = (v) => (v ? `${v.ok} / ${v.tried} 回` : '記録なし');
const day = (at) => (at ? new Date(Date.parse(at) + 9 * 3600000).toISOString().slice(0, 10) : '記録なし');

/** 画面・表・前後の比較が同じ語で出す、全体の数字 */
export function metricLines(m) {
  return [
    ['自動の入り直し (成功 / 試行)', of(m.autoRecovery)],
    ['本人のログイン', num(m.manualLogins, ' 回')],
    ['同じ取得元での再発', num(m.recurrences, ' 回')],
    ['事前の確認が外れた', num(m.preflightMisjudged, ' 回')],
    ['毎朝の定例が回った日 (全段成功 / 回った / 予定)', m.daily ? `${m.daily.ok} / ${m.daily.ran} / ${m.daily.expected} 日` : '記録なし'],
    ['記録の書き込みの失敗', m.runs ? `${m.runs.saveFailed} / ${m.runs.total} 回` : '記録なし'],
    ['GitHub への反映の失敗', m.runs ? `${m.runs.publishFailed} / ${m.runs.total} 回` : '記録なし'],
    ['証跡の保管の失敗', num(m.vaultFailures, ' 件')],
    ['通知の失敗', m.notices ? `${m.notices.failed} / ${m.notices.total} 件` : '記録なし'],
    ['ログイン待ちのカード', num(m.loginCards, ' 枚')],
  ];
}

/** 取得元の行。範囲を持つ取得元は、範囲の行を続ける */
export const metricRows = (m) => Object.entries(m.sources).flatMap(([id, s]) => [
  { id, scope: m.scopes[id] ? MEASUREMENT_SCOPES[id].main : null, ...s },
  ...(m.scopes[id]?.revenue.attempts ? [{ id, scope: MEASUREMENT_SCOPES[id].revenue.label, autoRecovery: null, manualLogins: null, ...m.scopes[id].revenue }] : []),
]);

/** 週次レビューに貼る表 */
export function formatAuthMetrics(m) {
  return [`認証付き取得の成績 (${day(m.from)} から ${m.days} 日。Mac での取得だけを数える。記録の無いものは 0 にしない)`, '',
    '| 取得元 | 成功 / 試行 | 成功率 | 認証の失敗 | 続けて失敗 | 欠測の日数 | 復旧まで (平均) | 自動の入り直し | 本人のログイン | 最後に成功 |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|---|',
    ...metricRows(m).map((s) => `| ${s.id}${s.scope ? ` (${s.scope})` : ''} | ${s.passes} / ${s.attempts} | ${pct(s.successRate)} | ${s.authFailures} | ${s.consecutiveFailures} | ${num(s.missingDays)} | ${num(s.recoveryDays, ' 日')} | ${s.scope === '売上' ? '—' : of(s.autoRecovery)} | ${s.scope === '売上' ? '—' : num(s.manualLogins)} | ${s.lastSuccessAt ? day(s.lastSuccessAt) : '記録なし'} |`),
    '', ...metricLines(m).map(([label, value]) => `- ${label}: ${value}`),
    `- 記録の始まり: 取得 ${day(MAC_COLLECTION_SINCE)}・ログイン ${day(m.eventsSince)}・保存の段 ${day(m.stagesSince)}・通知 ${day(m.noticesSince)}・毎朝の定例 ${day(m.daily?.since)}`].join('\n');
}

/** 施策の前と後を同じ数え方で並べる。期間の長さが違うので、回数はそのまま比べず成功率と欠測で読む */
export function formatAuthComparison(before, after, split) {
  const rate = (m, id, scope) => { const r = metricRows(m).find((x) => x.id === id && x.scope === scope); return r ? `${r.passes} / ${r.attempts} (${pct(r.successRate)})・欠測 ${num(r.missingDays, ' 日')}` : '記録なし'; };
  const all = [...metricRows(before), ...metricRows(after)];
  const keys = all.filter((r, i) => all.findIndex((x) => x.id === r.id && x.scope === r.scope) === i);
  const right = new Map(/** @type {[string, string][]} */ (metricLines(after)));
  return [`認証付き取得の前後の比較 (境目 ${split}。前 ${before.days} 日・後 ${after.days} 日)`, '', '| 項目 | 前 | 後 |', '|---|---|---|',
    ...keys.map((r) => `| ${r.id}${r.scope ? ` (${r.scope})` : ''} の取得 | ${rate(before, r.id, r.scope)} | ${rate(after, r.id, r.scope)} |`),
    ...metricLines(before).map(([label, value]) => `| ${label} | ${value} | ${right.get(label)} |`)].join('\n');
}
