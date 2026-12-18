/**
 * auth-status.mjs — 認証の状態を 1 つにまとめる。画面 /ops/auth・通知・`npm run auth:status` が同じ結果を読む。
 *
 * 入力は 4 つ: 保存済み cookie の期限と失敗印 (session-preflight.mjs)、実際の取得の成否 (台帳 revenue.authenticated の履歴)、
 * 確認とログインの出来事 (auth-events.mjs)、サービスの棚卸し (台帳 ops.auth-services)。
 * cookie の期限は「まだ切れていない」ことしか示さないので、実際に開いた・取得した結果が新しければそちらを優先する。
 * ブラウザを開かず、ネットワークにも出ない。cookie の値・ID は読まない・出さない。
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { datasetPath } from '../../../../config/datasets.mjs';
import { readAuthEvents } from './auth-events.mjs';
import { attemptsBySource, authMetrics, latestMeasurement, readMeasurementHistory, scopeAttempts } from './auth-metrics.mjs';
import { releaseFailMarks } from './fail-mark.mjs';
import { runPreflight } from './session-preflight.mjs';
import { RECORD_FILE as DAILY_RECORD } from '../daily-task/record.mjs';
import { measurementClone, cloneBusy, readPending } from './collect-run.mjs';
import { AUTH_STATES, MEASUREMENT_SCOPES, formatJst } from './session-states.mjs';

const require = createRequire(import.meta.url);
const DAY_MS = 86400000;
/** 切れたとき、資格情報で 1 回だけ自動で入り直せる取得元 (refresh-session.mjs を呼ぶ週次・毎朝の処理の対象) */
export const AUTO_RELOGIN = new Set(['a8', 'kdp', 'note', 'rakuten']);
/** 失敗のコード → 状態。ここに無いコード (report_incomplete など) は認証の問題ではない */
const OUTCOME_STATES = {
  auth_required: 'rejected', session_missing: 'rejected', session_expired: 'rejected', no_credential: 'no_credential', auth_failed: 'auth_failed',
  human_2fa: 'human_2fa', captcha: 'captcha', account_mismatch: 'account_mismatch', permission_denied: 'permission_denied',
  profile_in_use: 'profile_in_use', profile_open: 'profile_in_use', ui_changed: 'ui_changed',
  login_failed: 'auth_failed', human_required: 'human_2fa', reports_auth_required: 'rejected',
  network_error: 'network_error', timeout: 'network_error', service_outage: 'service_outage',
};
const SEVERITY = ['autologin_failed', 'captcha', 'human_2fa', 'account_mismatch', 'permission_denied', 'auth_failed', 'no_credential', 'ui_changed', 'rejected', 'expired', 'scope_blocked', 'profile_in_use', 'expiring', 'service_outage', 'network_error', 'unknown', 'valid'];

export const readAuthServices = (root) => JSON.parse(readFileSync(join(root, datasetPath('ops.auth-services')), 'utf8')).services;

/** 通信・障害・使用中。入れるかどうかを示さないので、前の「拒否された」を打ち消さない */
const TRANSIENT = new Set(['network_error', 'service_outage', 'profile_in_use']);
/** 期限を読めないサービスで、最後に入れた結果を「いまも入れる」とみなす日数。週 1 回の取得 + 1 日 */
const PROOF_DAYS = 8;

/** 実際に開いた・取得した結果のうち最も新しいもの。認証と関係の無い失敗は「入れた」証拠にも「切れた」証拠にもしない */
export function latestEvidence({ attempts = [], events = [] }) {
  const rows = [
    ...attempts.map((a) => ({ at: a.at, via: '取得', outcome: a.ok ? 'ok' : a.code })),
    ...events.filter((e) => e.kind === 'verify' || e.kind === 'login').map((e) => ({ at: e.at, via: e.kind === 'login' ? 'ログイン' : '確認', outcome: e.outcome })),
  ].filter((r) => r.outcome === 'ok' || OUTCOME_STATES[r.outcome]);
  rows.sort((a, b) => a.at.localeCompare(b.at));
  const decided = rows.filter((r) => !TRANSIENT.has(OUTCOME_STATES[r.outcome])).at(-1);
  // 拒否された後に通信の失敗が続いても、本人の対応が要ることは変わらない
  return decided && decided.outcome !== 'ok' ? decided : rows.at(-1) ?? null;
}

/**
 * cookie と失敗印の判定に、実際の結果を重ねる。
 * @param {{ state: string, reason: string }} session
 * @param {{ at: string, via: string, outcome: string } | null} evidence
 */
export function overlayState(session, evidence, now = Date.now()) {
  if (session.state === 'autologin_failed' || !evidence) return { state: session.state, reason: session.reason };
  const when = `${formatJst(evidence.at)} の${evidence.via}`;
  if (evidence.outcome !== 'ok') {
    const found = OUTCOME_STATES[evidence.outcome];
    // 期限切れは自動で入り直せるが、資格情報が無い・権限が足りないなどは自動では直らない
    return { state: session.state === 'expired' && (found === 'rejected' || TRANSIENT.has(found)) ? 'expired' : found, reason: `${when}で確かめた結果` };
  }
  const days = Math.floor((now - Date.parse(evidence.at)) / DAY_MS);
  if (session.state === 'unknown' && days >= PROOF_DAYS) return { state: 'unknown', reason: `最後に入れたのは ${days} 日前 (${when})。期限を読めないので、いまも入れるかは確かめるまで分からない` };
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
function recordState(service, { root, now, events, dailyRecords }) {
  if (!service.evidence) return { state: 'unknown', reason: '状態を読める記録が無い', lastSuccessAt: null };
  const { dir, file } = service.evidence;
  if (service.evidence.source) return recordedOutcome(service, { events, dailyRecords, now });
  let names = [];
  try { names = file ? readFileSync(join(root, file), 'utf8').split('\n').map((line) => line.split(',')[0]) : readdirSync(join(root, dir)); } catch { /* 無ければ下で「確認できない」 */ }
  const newest = newestRecordDate(names);
  if (newest === null) return { state: 'unknown', stale: true, reason: `${file ?? dir} に記録が無い`, lastSuccessAt: null };
  const age = Math.floor((now - newest) / DAY_MS);
  const lastSuccessAt = new Date(newest).toISOString();
  const denied = deniedPart(service.evidence.part, root);
  if (denied === 'unread' && age <= service.evidence.maxAgeDays) return { state: 'valid', reason: `${age} 日前の記録がある。${service.evidence.part.label}が読めているかは、この端末の記録では確かめられない (生の記録は R2 にある)`, lastSuccessAt };
  if (denied && age <= service.evidence.maxAgeDays) return { state: 'scope_blocked', part: denied, reason: `${age} 日前の記録はあるが、${denied.label}だけは権限が足りず読めていない`, release: `${denied.label}の記録が入ること`, lastSuccessAt };
  return age <= service.evidence.maxAgeDays
    ? { state: 'valid', reason: `${age} 日前の記録がある。期限は読めない`, lastSuccessAt }
    : { state: 'unknown', stale: true, reason: `最後の記録が ${age} 日前 (目安は ${service.evidence.maxAgeDays} 日)。認証の失敗かは CI の実行結果で確かめる`, lastSuccessAt };
}

/** 記録の中で、権限が足りないと返された部分。足りていれば null、記録を読めなければ 'unread' (理由の本文は ID を含むので写さない) */
function deniedPart(part, root) {
  if (!part) return null;
  try {
    // file があれば日付のフォルダの中のそのファイル (Instagram のアカウントの記録)、無ければ日付の名前の JSON
    const name = readdirSync(join(root, part.dir)).filter((n) => (part.file ? /^\d{4}-\d{2}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}\.json$/).test(n)).sort().at(-1);
    if (part.file) {
      // アカウントの記録が無い週 (2026-12-18 より前) は、権限について何も言わない
      const file = join(root, part.dir, name, part.file);
      return existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).permissions?.[part.field] === 'denied' ? part : null;
    }
    const json = JSON.parse(readFileSync(join(root, part.dir, name), 'utf8'));
    const value = json[part.field];
    return value?.status === 'unavailable' && /does not have permission|authz/i.test(String(value.reason)) ? part : null;
  } catch { return 'unread'; }
}

/** ほかの定期処理が実際に使えたかで判定する (gh = 朝の要約の読み取り、vault = 取得の証跡の保管) */
function recordedOutcome(service, { events, dailyRecords, now }) {
  const rows = service.evidence.source === 'gh'
    ? (dailyRecords ?? []).filter((r) => r.summary).map((r) => ({ at: r.at, ok: !(r.summary.errors ?? []).some((e) => e.startsWith('gh ')) }))
    : events.filter((e) => e.kind === 'vault').map((e) => ({ at: e.at, ok: e.outcome === 'ok' }));
  const via = service.evidence.source === 'gh' ? '朝の要約の読み取り' : '証跡の保管';
  const lastSuccessAt = rows.filter((r) => r.ok).at(-1)?.at ?? null;
  const last = rows.at(-1);
  if (!last) return { state: 'unknown', reason: `${via}の記録がまだ無い`, lastSuccessAt };
  const age = Math.floor((now - Date.parse(last.at)) / DAY_MS);
  if (last.ok && age <= service.evidence.maxAgeDays) return { state: 'valid', reason: `${formatJst(last.at)} の${via}で使えた`, lastSuccessAt };
  return { state: 'unknown', stale: true, reason: last.ok ? `${via}が ${age} 日前で止まっている` : `${formatJst(last.at)} の${via}に失敗した。鍵か通信かは、この記録だけでは分からない`, lastSuccessAt };
}

/** 土曜の取得の締め切り。この時刻を過ぎても試していない取得元があれば、取得そのものが動いていない */
const WEEKLY_DUE = { day: 6, hour: 12 };
/** 直近の締め切りが過ぎた土曜の 0 時 (日本時間) */
export function lastWeeklyStart(now) {
  const jst = new Date(now + 9 * 3600000);
  const back = (jst.getUTCDay() - WEEKLY_DUE.day + 7) % 7;
  const midnight = Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate() - back) - 9 * 3600000;
  return midnight + WEEKLY_DUE.hour * 3600000 <= now ? midnight : midnight - 7 * DAY_MS;
}

/**
 * ログインではないが、本人に知らせる止まり方 (反映の途中停止・取得が動いていない)。通知と画面がサービスの行と同じ形で読む。
 * @param {{ unsaved: { stage: string, at: string | null } | null, missing: string[], since: number }} input
 */
export function systemAlerts({ unsaved, missing, since }) {
  const base = { who: 'owner', state: 'stopped', stateLabel: '止まっている', cause: null, weekly: true, markedAt: null, human: 'npm run weekly:collect' };
  const day = formatJst(new Date(since).toISOString()).slice(0, 10);
  return [
    missing.length ? { ...base, id: 'weekly-missing', label: '土曜の取得', causeLabel: '動いていない', reason: `${day} 以降に試していない: ${missing.join('・')}`, recovery: 'npm run weekly:collect', stoppedJobs: ['週次の取得'] } : null,
    unsaved ? { ...base, id: 'unsaved', label: '取得した記録の反映', causeLabel: '途中で止まった', reason: `${unsaved.stage} で止まり、GitHub へ届いていない。取り直さずに続きから反映する`, recovery: 'npm run auth:recover -- --required', stoppedJobs: ['取得した記録の反映'] } : null,
  ].filter(Boolean);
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
 * @param {{ root: string, now?: number, services?: any[], preflight?: any, history?: any[], events?: any[], cards?: any[] | null, release?: boolean, pending?: { runId: string | null, stage: string, at: string | null } | null, daily?: any[] | null, compare?: string | null }} options
 *   release: 条件を満たした失敗印を消すか (既定は消さない)。services などはテスト用
 */
export function buildAuthStatus({ root, now = Date.now(), services = undefined, preflight = undefined, history = undefined, events = undefined, cards = undefined, release = false, pending = undefined, daily = undefined, compare = null }) {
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
  const dailyRecords = daily === undefined ? readDailyRecords(root) : daily;
  const input = { snapshots: current, events: log, dailyRecords, now };
  const metrics = authMetrics({ ...input, loginCards: open ? open.filter((c) => (c.waits ?? []).includes('ログイン')).length : null });
  const conflicts = [];

  const rows = list.map((service) => {
    const own = sessions.filter((s) => service.sessions.includes(s.source));
    const mine = log.filter((e) => e.source === service.measurement || service.sessions.includes(e.source));
    const evidence = latestEvidence({ attempts: service.measurement ? attempts[service.measurement] : [], events: mine });
    const live = service.status === 'active' || service.status === 'paused';
    let current;
    if (!live) current = { state: 'unknown', reason: service.purpose, lastSuccessAt: null };
    else if (own.length) {
      const overlaid = own.map((s) => ({ ...s, ...overlayState(s, evidence, now) }));
      const worst = overlaid.sort((a, b) => SEVERITY.indexOf(a.state) - SEVERITY.indexOf(b.state))[0];
      current = { ...worst, lastSuccessAt: metrics.sources[service.measurement]?.lastSuccessAt ?? worst.lastSuccessAt };
    } else current = recordState(service, { root, now, events: log, dailyRecords });
    // 範囲ごとの成否。売上だけが再確認を求められていれば、閲覧数の成功は保ったまま、売上を本人の対応に残す。
    // 再確認は約 30 分で切れるので、画面で入れたことではなく、売上を実際に取得できたことでだけ解除する
    const def = live ? MEASUREMENT_SCOPES[service.measurement]?.revenue : null;
    const revenue = def ? scopeAttempts(attempts[service.measurement]).at(-1) ?? null : null;
    if (revenue?.code === 'verification_required' && ['valid', 'expiring', 'unknown'].includes(current.state)) {
      current = { ...current, state: 'scope_blocked', scope: 'revenue', reason: `${formatJst(revenue.at)} の取得で、${def.label}だけがパスワードの再確認を求められた。${MEASUREMENT_SCOPES[service.measurement].main}の取得は別に数える`,
        release: `${def.label}まで取得できること` };
    }
    const main = metrics.sources[service.measurement];
    const inner = metrics.scopes[service.measurement]?.revenue;
    const scopes = def ? [
      { id: 'main', label: MEASUREMENT_SCOPES[service.measurement].main, ok: main ? main.consecutiveFailures === 0 && main.attempts > 0 : null, code: main?.lastCode ?? null, lastSuccessAt: main?.lastSuccessAt ?? null, consecutiveFailures: main?.consecutiveFailures ?? null },
      { id: 'revenue', label: def.label, ok: inner?.attempts ? inner.consecutiveFailures === 0 : null, code: inner?.lastCode ?? null, lastSuccessAt: inner?.lastSuccessAt ?? null, consecutiveFailures: inner?.attempts ? inner.consecutiveFailures : null },
    ] : [];
    const mark = marks.find((m) => own.some((s) => s.source === m.source));
    if (live) conflicts.push(...mismatches({ service, session: own[0], evidence, mark, events: mine }));
    const auto = service.sessions.some((id) => AUTO_RELOGIN.has(id));
    // note で自動化しているのは売上のパスワードの再確認だけ。ログイン自体を拒否されたら本人しか直せない
    const broken = current.state === 'expired' || (current.state === 'rejected' && service.id !== 'note');
    const who = !live ? 'none' : service.status === 'paused' && current.state === 'unknown' ? 'none' : current.stale ? 'owner' : broken && auto ? 'auto' : AUTH_STATES[current.state].who;
    const scopedOut = current.part?.job ? [current.part.job] : current.scope === 'revenue' ? service.jobs.filter((j) => j.includes(MEASUREMENT_SCOPES[service.measurement].revenue.jobs)) : service.jobs;
    const lastAuto = mine.filter((e) => e.kind === 'login' && e.by !== 'human' && e.by !== 'session').at(-1);
    const expiry = current.expiresAt ?? null;
    return {
      id: service.id, label: service.label, status: service.status, purpose: service.purpose, method: service.method, browser: service.browser,
      state: current.state, stateLabel: AUTH_STATES[current.state].label, who, reason: current.reason,
      stale: current.stale === true, cause: current.cause ?? null, causeLabel: current.stale ? '記録が止まっている' : current.part ? `${current.part.label}の権限が足りない` : current.state === 'scope_blocked' ? `${MEASUREMENT_SCOPES[service.measurement].revenue.label}は再確認が要る` : current.cause ? AUTH_STATES[current.cause]?.label ?? null : null, scope: current.scope ?? null,
      markedAt: current.failedAt ?? null, release: current.release ?? null,
      // 何を見て決めたか。expiry = cookie の期限だけ (実際に開いた結果ではない)
      basis: !live ? null : evidence ? 'actual' : own.length ? 'expiry' : service.evidence ? 'record' : null,
      // 記録のファイル名から読んだ日付は時刻を持たない
      successIsDate: Boolean(service.evidence && !service.evidence.source),
      lastCheckedAt: evidence?.at ?? null, lastSuccessAt: current.lastSuccessAt ?? null,
      expiresAt: expiry, daysLeft: expiry ? Math.floor((Date.parse(expiry) - now) / DAY_MS) : null, expiryNote: service.expiry,
      consecutiveFailures: service.measurement ? metrics.sources[service.measurement]?.consecutiveFailures ?? null : null,
      // 取得はできたのに、収益の台帳へ書けなかった。取り直すと書き直す
      ledgerFailed: Boolean(service.measurement) && ((measurement?.revenueDaily ?? []).some((d) => d.channel === service.measurement && d.status === 'failed') || (service.measurement === 'kdp' && measurement?.salesLedger?.status === 'failed')),
      scopes, autoRecover: auto, autoPaused: current.state === 'autologin_failed', lastAuto: lastAuto ? { at: lastAuto.at, outcome: lastAuto.outcome } : null,
      recovery: recoverCommand(service), human: service.human, fix: service.fix ?? null, weekly: service.weekly, schedule: service.schedule, writes: service.writes,
      jobs: service.jobs, stoppedJobs: ['owner', 'auto'].includes(who) && current.state !== 'expiring' ? scopedOut : [], owner: service.owner, api: service.api,
      cards: open ? service.cards.filter((id) => open.some((c) => c.id === id)) : [],
    };
  });
  const owner = rows.filter((r) => r.who === 'owner');
  const unsaved = pending === undefined ? (cloneBusy() ? null : readPending(measurementClone())) : pending;
  const since = lastWeeklyStart(now);
  const missing = rows.filter((r) => r.weekly && r.status === 'active').filter((r) => {
    const source = list.find((s) => s.id === r.id).measurement;
    return !(attempts[source] ?? []).some((a) => Date.parse(a.at) >= since);
  }).map((r) => r.label);
  return {
    schemaVersion: 2, generatedAt: new Date(now).toISOString(), services: rows, metrics, releasedMarks: marks,
    ...(compare ? { comparison: { split: compare, before: authMetrics({ ...input, from: 0, until: Date.parse(`${compare}T00:00:00+09:00`) - 1 }), after: authMetrics({ ...input, from: Date.parse(`${compare}T00:00:00+09:00`) }) } } : {}),
    // 取得はできたのに、記録の反映 (commit・push) が終わっていない回。無ければ null
    unsaved,
    alerts: systemAlerts({ unsaved, missing, since }),
    lists: { owner: owner.map((r) => r.id), beforeWeekly: rows.filter((r) => r.weekly && r.who === 'owner').map((r) => r.id),
      stoppedJobs: rows.flatMap((r) => r.stoppedJobs.map((job) => ({ service: r.id, label: r.label, job }))),
      autoFailed: rows.filter((r) => r.autoPaused || (r.lastAuto && !['ok', 'session'].includes(r.lastAuto.outcome) && r.who !== 'none')).map((r) => r.id), mismatches: conflicts },
  };
}

/** 毎朝の定例の記録。無ければ null (0 回と区別する) */
function readDailyRecords(root) {
  try { return readFileSync(join(root, DAILY_RECORD), 'utf8').split('\n').filter(Boolean).flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } }); } catch { return null; }
}

/** 開いているカード。読めなければ null (0 枚と区別する) */
function openCards(root) {
  try {
    const { TODO_DIR, parseBacklog } = require('../management/backlog-lib.cjs');
    return parseBacklog(readFileSync(join(root, TODO_DIR, 'backlog.md'), 'utf8'));
  } catch { return null; }
}

const BASIS = { actual: '実際に開いた結果', expiry: 'cookie の期限だけ', record: '記録の新しさ' };
const lastSuccess = (r) => (r.lastSuccessAt ? formatJst(r.lastSuccessAt).slice(0, r.successIsDate ? 10 : 16) : '記録なし');
const WHO = { owner: '本人の対応', auto: '次の自動処理', wait: '時間を置く', none: '—' };
export function formatAuthStatus(status) {
  return [`認証の状態 (${formatJst(status.generatedAt)})`, '',
    '| サービス | 状態 | 判定の根拠 | 次に動く人 | 最後に成功 | 理由 | 復旧 |', '|---|---|---|---|---|---|---|',
    ...status.services.filter((r) => r.status === 'active' || r.status === 'paused').map((r) => `| ${r.label} | ${r.stateLabel}${r.causeLabel ? ` (${r.causeLabel})` : ''} | ${BASIS[r.basis] ?? '—'} | ${WHO[r.who]} | ${lastSuccess(r)} | ${r.reason}${r.release ? `。解除: ${r.release}` : ''} | ${r.who === 'owner' && r.recovery ? `\`${r.recovery}\`` : '—'} |`),
    ...status.services.filter((r) => r.scopes.length).map((r) => `${r.label}: ${r.scopes.map((s) => `${s.label} ${s.ok === null ? '記録なし' : s.ok ? '取得できている' : `取得できていない (${s.code})`}`).join(' / ')}`),
    ...(status.alerts.length ? ['', '止まっている処理:', ...status.alerts.map((a) => `- ${a.label}: ${a.causeLabel}。${a.reason}。復旧: \`${a.recovery}\``)] : []),
    ...(status.lists.mismatches.length ? ['', '状態と実際の結果の食い違い:', ...status.lists.mismatches.map((m) => `- ${m.label}: ${m.text}`)] : []),
  ].join('\n');
}
