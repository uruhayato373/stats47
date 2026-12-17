/**
 * auth-status.mjs — 認証の状態を 1 つにまとめる。画面 /ops/auth・通知・`npm run auth:status` が同じ結果を読む。
 *
 * 入力は 4 つ: 保存済み cookie の期限と失敗印 (session-preflight.mjs)、実際の取得の成否 (台帳 revenue.authenticated の履歴)、
 * 確認とログインの出来事 (auth-events.mjs)、サービスの棚卸し (台帳 ops.auth-services)。
 * cookie の期限は「まだ切れていない」ことしか示さないので、実際に開いた・取得した結果が新しければそちらを優先する。
 * ブラウザを開かず、ネットワークにも出ない。cookie の値・ID は読まない・出さない。
 */
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { datasetPath } from '../../../../config/datasets.mjs';
import { readAuthEvents } from './auth-events.mjs';
import { attemptsBySource, authMetrics, latestMeasurement, readMeasurementHistory } from './auth-metrics.mjs';
import { releaseFailMarks } from './fail-mark.mjs';
import { runPreflight } from './session-preflight.mjs';
import { AUTH_STATES, formatJst } from './session-states.mjs';

const require = createRequire(import.meta.url);
const DAY_MS = 86400000;
/** 切れたとき、資格情報で 1 回だけ自動で入り直せる取得元 (refresh-session.mjs を呼ぶ週次・毎朝の処理の対象) */
export const AUTO_RELOGIN = new Set(['a8', 'kdp', 'note', 'rakuten']);
/** 失敗のコード → 状態。ここに無いコード (report_incomplete など) は認証の問題ではない */
const OUTCOME_STATES = {
  auth_required: 'rejected', session_missing: 'rejected', session_expired: 'rejected', no_credential: 'no_credential', auth_failed: 'auth_failed',
  human_2fa: 'human_2fa', captcha: 'captcha', account_mismatch: 'account_mismatch', permission_denied: 'permission_denied',
  profile_in_use: 'profile_in_use', profile_open: 'profile_in_use', ui_changed: 'ui_changed',
  network_error: 'network_error', timeout: 'network_error', service_outage: 'service_outage',
};
const SEVERITY = ['autologin_failed', 'captcha', 'human_2fa', 'account_mismatch', 'permission_denied', 'auth_failed', 'no_credential', 'ui_changed', 'rejected', 'expired', 'profile_in_use', 'expiring', 'service_outage', 'network_error', 'unknown', 'valid'];

export const readAuthServices = (root) => JSON.parse(readFileSync(join(root, datasetPath('ops.auth-services')), 'utf8')).services;

/** 実際に開いた・取得した結果のうち最も新しいもの。認証と関係の無い失敗は「入れた」証拠にも「切れた」証拠にもしない */
export function latestEvidence({ attempts = [], events = [] }) {
  const rows = [
    ...attempts.map((a) => ({ at: a.at, via: '取得', outcome: a.ok ? 'ok' : a.code })),
    ...events.filter((e) => e.kind === 'verify' || e.kind === 'login').map((e) => ({ at: e.at, via: e.kind === 'login' ? 'ログイン' : '確認', outcome: e.outcome })),
  ].filter((r) => r.outcome === 'ok' || OUTCOME_STATES[r.outcome]);
  return rows.sort((a, b) => a.at.localeCompare(b.at)).at(-1) ?? null;
}

/**
 * cookie と失敗印の判定に、実際の結果を重ねる。
 * @param {{ state: string, reason: string }} session
 * @param {{ at: string, via: string, outcome: string } | null} evidence
 */
export function overlayState(session, evidence) {
  if (session.state === 'autologin_failed' || !evidence) return { state: session.state, reason: session.reason };
  const when = `${formatJst(evidence.at)} の${evidence.via}`;
  if (evidence.outcome !== 'ok') return { state: session.state === 'expired' ? 'expired' : OUTCOME_STATES[evidence.outcome], reason: `${when}で確かめた結果` };
  if (session.state === 'unknown') return { state: 'valid', reason: `${when}では入れた。期限は読めない (${session.reason})` };
  return { state: session.state, reason: session.state === 'valid' ? `${when}で入れた。cookie も期限内` : session.reason };
}

/** 記録のファイル名 (YYYY-MM-DD か YYYY-Www) から最も新しい日を出す。週は土曜の日付にする */
export function newestRecordDate(names) {
  const days = names.flatMap((name) => {
    const day = /(\d{4}-\d{2}-\d{2})/.exec(name)?.[1];
    if (day) return [Date.parse(day)];
    const week = /(\d{4})-W(\d{2})/.exec(name);
    if (!week) return [];
    const jan4 = Date.UTC(Number(week[1]), 0, 4);
    return [jan4 - (((new Date(jan4).getUTCDay() + 6) % 7) - (Number(week[2]) - 1) * 7 - 5) * DAY_MS];
  }).filter(Number.isFinite);
  return days.length ? Math.max(...days) : null;
}

/** ブラウザに頼らないサービス (API・鍵)。期限を読む手段が無いので、記録の新しさだけで分ける */
function recordState(service, { root, now }) {
  if (!service.evidence) return { state: 'unknown', reason: '状態を読める記録が無い', lastSuccessAt: null };
  const { dir, file } = service.evidence;
  let names = [];
  try { names = file ? readFileSync(join(root, file), 'utf8').split('\n').map((line) => line.split(',')[0]) : readdirSync(join(root, dir)); } catch { /* 無ければ下で「確認できない」 */ }
  const newest = newestRecordDate(names);
  if (newest === null) return { state: 'unknown', stale: true, reason: `${file ?? dir} に記録が無い`, lastSuccessAt: null };
  const age = Math.floor((now - newest) / DAY_MS);
  const lastSuccessAt = new Date(newest).toISOString();
  return age <= service.evidence.maxAgeDays
    ? { state: 'valid', reason: `${age} 日前の記録がある。期限は読めない`, lastSuccessAt }
    : { state: 'unknown', stale: true, reason: `最後の記録が ${age} 日前 (目安は ${service.evidence.maxAgeDays} 日)。認証の失敗かは CI の実行結果で確かめる`, lastSuccessAt };
}

/** 復旧の入口。値やパスワードを含まない固定の文だけを返す */
export const recoverCommand = (service) => (service.status === 'active' || service.status === 'paused') && ['gsc-ui', 'a8', 'rakuten', 'note', 'kdp', 'x'].includes(service.id)
  ? `npm run auth:recover -- ${service.id === 'gsc-ui' ? 'gsc' : service.id}` : null;

function mismatches({ service, session, evidence, mark, events }) {
  const out = [];
  if (mark && !mark.released && evidence?.outcome === 'ok' && evidence.via === '取得' && evidence.at > mark.markAt) out.push(`失敗の印が残っているが、印より後の取得は成功している。${mark.reason}`);
  if (session?.state === 'valid' && evidence && evidence.outcome !== 'ok' && OUTCOME_STATES[evidence.outcome] === 'rejected') out.push(`cookie は期限内だが、${formatJst(evidence.at)} の${evidence.via}で拒否された`);
  const verified = events.filter((e) => e.kind === 'verify' && e.outcome === 'ok').at(-1);
  if (verified && evidence?.via === '取得' && OUTCOME_STATES[evidence.outcome] === 'rejected' && verified.at < evidence.at && Date.parse(evidence.at) - Date.parse(verified.at) < 7 * DAY_MS) out.push('事前の確認では入れたが、取得で拒否された');
  return out.map((text) => ({ service: service.id, label: service.label, text }));
}

/**
 * @param {{ root: string, now?: number, services?: any[], preflight?: any, history?: any[], events?: any[], cards?: any[] | null, release?: boolean }} options
 *   release: 条件を満たした失敗印を消すか (既定は消さない)。services などはテスト用
 */
export function buildAuthStatus({ root, now = Date.now(), services = undefined, preflight = undefined, history = undefined, events = undefined, cards = undefined, release = false }) {
  const list = services ?? readAuthServices(root);
  const versions = history ?? readMeasurementHistory(root);
  const measurement = latestMeasurement(versions);
  const marks = release ? releaseFailMarks(root, measurement) : [];
  const sessions = (preflight ?? runPreflight({ root, now })).sources;
  const log = events ?? readAuthEvents(root);
  const open = cards === undefined ? openCards(root) : cards;
  const attempts = attemptsBySource(versions);
  // 撤退した取得元は成績に混ぜない
  const live = new Set(list.filter((x) => x.status !== 'retired').map((x) => x.measurement));
  const current = versions.map((v) => ({ ...v, sources: (v?.sources ?? []).filter((x) => live.has(x.source)) }));
  const metrics = authMetrics({ snapshots: current, events: log, now, loginCards: open ? open.filter((c) => (c.waits ?? []).includes('ログイン')).length : null });
  const conflicts = [];

  const rows = list.map((service) => {
    const own = sessions.filter((s) => service.sessions.includes(s.source));
    const mine = log.filter((e) => e.source === service.measurement || service.sessions.includes(e.source));
    const evidence = latestEvidence({ attempts: service.measurement ? attempts[service.measurement] : [], events: mine });
    const live = service.status === 'active' || service.status === 'paused';
    let current;
    if (!live) current = { state: 'unknown', reason: service.purpose, lastSuccessAt: null };
    else if (own.length) {
      const overlaid = own.map((s) => ({ ...s, ...overlayState(s, evidence) }));
      const worst = overlaid.sort((a, b) => SEVERITY.indexOf(a.state) - SEVERITY.indexOf(b.state))[0];
      current = { ...worst, lastSuccessAt: metrics.sources[service.measurement]?.lastSuccessAt ?? worst.lastSuccessAt };
    } else current = recordState(service, { root, now });
    const mark = marks.find((m) => own.some((s) => s.source === m.source));
    if (live) conflicts.push(...mismatches({ service, session: own[0], evidence, mark, events: mine }));
    const auto = service.sessions.some((id) => AUTO_RELOGIN.has(id));
    const broken = current.state === 'expired' || current.state === 'rejected';
    const who = !live ? 'none' : service.status === 'paused' && current.state === 'unknown' ? 'none' : current.stale ? 'owner' : broken && auto ? 'auto' : AUTH_STATES[current.state].who;
    const scopedOut = current.scope === 'revenue' ? service.jobs.filter((j) => /売上/.test(j)) : service.jobs;
    const lastAuto = mine.filter((e) => e.kind === 'login' && e.by !== 'human' && e.by !== 'session').at(-1);
    const expiry = current.expiresAt ?? null;
    return {
      id: service.id, label: service.label, status: service.status, purpose: service.purpose, method: service.method, browser: service.browser,
      state: current.state, stateLabel: AUTH_STATES[current.state].label, who, reason: current.reason,
      stale: current.stale === true, cause: current.cause ?? null, causeLabel: current.stale ? '記録が止まっている' : current.cause ? AUTH_STATES[current.cause]?.label ?? null : null, scope: current.scope ?? null,
      markedAt: current.failedAt ?? null, release: current.release ?? null,
      lastCheckedAt: evidence?.at ?? null, lastSuccessAt: current.lastSuccessAt ?? null,
      expiresAt: expiry, daysLeft: expiry ? Math.floor((Date.parse(expiry) - now) / DAY_MS) : null, expiryNote: service.expiry,
      consecutiveFailures: service.measurement ? metrics.sources[service.measurement]?.consecutiveFailures ?? null : null,
      autoRecover: auto, autoPaused: current.state === 'autologin_failed', lastAuto: lastAuto ? { at: lastAuto.at, outcome: lastAuto.outcome } : null,
      recovery: recoverCommand(service), human: service.human, weekly: service.weekly, schedule: service.schedule, writes: service.writes,
      jobs: service.jobs, stoppedJobs: ['owner', 'auto'].includes(who) && current.state !== 'expiring' ? scopedOut : [], owner: service.owner, api: service.api,
      cards: open ? service.cards.filter((id) => open.some((c) => c.id === id)) : [],
    };
  });
  const owner = rows.filter((r) => r.who === 'owner');
  return {
    schemaVersion: 2, generatedAt: new Date(now).toISOString(), services: rows, metrics, releasedMarks: marks,
    lists: { owner: owner.map((r) => r.id), beforeWeekly: rows.filter((r) => r.weekly && r.who === 'owner').map((r) => r.id),
      stoppedJobs: rows.flatMap((r) => r.stoppedJobs.map((job) => ({ service: r.id, label: r.label, job }))),
      autoFailed: rows.filter((r) => r.autoPaused || (r.lastAuto && !['ok', 'session'].includes(r.lastAuto.outcome) && r.who !== 'none')).map((r) => r.id), mismatches: conflicts },
  };
}

/** 開いているカード。読めなければ null (0 枚と区別する) */
function openCards(root) {
  try {
    const { TODO_DIR, parseBacklog } = require('../management/backlog-lib.cjs');
    return parseBacklog(readFileSync(join(root, TODO_DIR, 'backlog.md'), 'utf8'));
  } catch { return null; }
}

const WHO = { owner: '本人の対応', auto: '次の自動処理', wait: '時間を置く', none: '—' };
export function formatAuthStatus(status) {
  return [`認証の状態 (${formatJst(status.generatedAt)})`, '',
    '| サービス | 状態 | 次に動く人 | 最後に成功 | 理由 | 復旧 |', '|---|---|---|---|---|---|',
    ...status.services.filter((r) => r.status === 'active' || r.status === 'paused').map((r) => `| ${r.label} | ${r.stateLabel}${r.causeLabel ? ` (${r.causeLabel})` : ''} | ${WHO[r.who]} | ${r.lastSuccessAt ? formatJst(r.lastSuccessAt) : '記録なし'} | ${r.reason}${r.release ? `。解除: ${r.release}` : ''} | ${r.who === 'owner' && r.recovery ? `\`${r.recovery}\`` : '—'} |`),
    ...(status.lists.mismatches.length ? ['', '状態と実際の結果の食い違い:', ...status.lists.mismatches.map((m) => `- ${m.label}: ${m.text}`)] : []),
  ].join('\n');
}
