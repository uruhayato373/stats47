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

/** 認証が原因の失敗。報告の欠け・通信・保管の失敗は含めない */
export const AUTH_CODES = new Set(['auth_required', 'session_missing', 'account_mismatch', 'permission_denied', 'human_2fa', 'captcha']);
const DAY_MS = 86400000;
/** 取得は週 1 回。成功の間隔がこれを超えた分だけを欠測の日数に数える */
const CADENCE_DAYS = 7;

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

/**
 * @param {{ snapshots: any[], events?: any[], loginCards?: number | null, now?: number, days?: number }} input days は数える期間
 */
export function authMetrics({ snapshots, events = [], loginCards = null, now = Date.now(), days = 90 }) {
  const since = now - days * DAY_MS;
  const inWindow = (at) => Date.parse(at) >= since;
  const bySource = attemptsBySource(snapshots);
  const sources = Object.fromEntries(Object.entries(bySource).map(([source, attempts]) => [source, sourceMetrics(attempts.filter((a) => inWindow(a.at)), now)]));
  const recent = events.filter((e) => inWindow(e.at));
  const auto = recent.filter((e) => e.kind === 'login' && e.by === 'credential-store' || e.kind === 'login' && e.by === 'auto' && ['auth_failed', 'ui_changed', 'human_2fa', 'captcha', 'undetermined'].includes(e.outcome));
  // 直前の 7 日に「入れる」と確かめたのに、取得で認証を拒まれた数
  let misjudged = 0;
  for (const [source, attempts] of Object.entries(bySource)) {
    for (const a of attempts) {
      if (!inWindow(a.at) || !AUTH_CODES.has(a.code)) continue;
      const before = recent.filter((e) => e.source === source && e.kind === 'verify' && Date.parse(e.at) < Date.parse(a.at) && Date.parse(a.at) - Date.parse(e.at) <= 7 * DAY_MS).at(-1);
      if (before?.outcome === 'ok') misjudged++;
    }
  }
  const has = recent.length > 0;
  return {
    days, sources,
    autoRecovery: has ? { tried: auto.length, ok: auto.filter((e) => e.outcome === 'ok').length } : null,
    manualLogins: has ? recent.filter((e) => e.kind === 'login' && e.by === 'human' && e.outcome === 'ok').length : null,
    preflightMisjudged: has ? misjudged : null,
    recurrences: Object.values(sources).reduce((sum, s) => sum + Math.max(0, s.incidents - 1), 0),
    loginCards, eventsSince: events[0]?.at ?? null,
  };
}

const pct = (v) => (v == null ? '記録なし' : `${Math.round(v * 100)}%`);
const num = (v, unit = '') => (v == null ? '記録なし' : `${Number.isInteger(v) ? v : v.toFixed(1)}${unit}`);

/** 週次レビューに貼る表 */
export function formatAuthMetrics(m) {
  return [`認証付き取得の成績 (直近 ${m.days} 日。記録の無いものは 0 にしない)`, '',
    '| 取得元 | 成功 / 試行 | 成功率 | 認証の失敗 | 続けて失敗 | 欠測の日数 | 復旧まで (平均) | 最後に成功 |', '|---|---:|---:|---:|---:|---:|---:|---|',
    ...Object.entries(m.sources).map(([id, s]) => `| ${id} | ${s.passes} / ${s.attempts} | ${pct(s.successRate)} | ${s.authFailures} | ${s.consecutiveFailures} | ${num(s.missingDays)} | ${num(s.recoveryDays, ' 日')} | ${s.lastSuccessAt?.slice(0, 10) ?? '記録なし'} |`),
    '', `- 自動の入り直し: ${m.autoRecovery ? `${m.autoRecovery.ok} / ${m.autoRecovery.tried} 回` : '記録なし'}`,
    `- 本人のログイン: ${num(m.manualLogins, ' 回')}`, `- 事前の確認が外れた回数: ${num(m.preflightMisjudged, ' 回')}`,
    `- 同じ取得元での再発: ${m.recurrences} 回`, `- ログイン待ちのカード: ${num(m.loginCards, ' 枚')}`,
    `- ログインの記録の始まり: ${m.eventsSince?.slice(0, 10) ?? '記録なし'}`].join('\n');
}
