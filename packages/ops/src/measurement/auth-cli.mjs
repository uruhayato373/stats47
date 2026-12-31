#!/usr/bin/env node
/**
 * auth-cli.mjs — 認証の確認と復旧の入口 (`npm run auth:status | auth:verify | auth:recover`)。
 *
 *   status                状態の一覧 (ブラウザを開かない)。--metrics で成績の表、--compare YYYY-MM-DD で前後の比較、--json で JSON
 *   verify SOURCE...      実際に入れるかを見るだけ。ID/PW を読まず、入り直さない
 *   check                 金曜の事前確認。土曜の取得と同じ経路で、取得に要る全部を 1 回ずつ確かめる。切れていれば
 *                         refresh-session.mjs と同じ規則で 1 回だけ入り直す (失敗の印があるものは送らない)
 *   recover SOURCE... | --required [--dry-run] [--no-collect]
 *                         本人が入り直し、入れたことを確かめ、前回失敗した計測だけを取り直す。--required は土曜の取得に要るもののうち、
 *                         直す必要があるものだけ。何度実行しても、入れているものは開かず、成功している計測は取り直さない
 *
 * 守ること:
 *   - 取り直すのは読み取りの計測 (sources.mjs の SOURCES) だけ。投稿・広告の申請・出品は、直っても自動で再実行しない
 *   - 2 段階認証・CAPTCHA は本人が通す。失敗の印は、入れたと確かめられたときだけ消える (fail-mark.mjs)
 *   - 2 つ同時に動かさない (lock)
 */
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readAuthEvents, recordAuthEvent } from './auth-events.mjs';
import { LOCK_ENV, acquireAuthLock, waitForAuthLock } from './auth-lock.mjs';
import { formatAuthComparison, formatAuthMetrics } from './auth-metrics.mjs';
import { buildAuthStatus, formatAuthStatus, readAuthServices } from './auth-status.mjs';
import { readPending, runResult } from './collect-run.mjs';
import { probeGscLogin } from './gsc-login-probe.mjs';
import { errorState, refresh } from './refresh-session.mjs';
import { SOURCES } from './sources.mjs';

/** 土曜の取得に要る取得元。note は売上の再確認が約 30 分で切れるので最後 */
export const WEEKLY_SOURCES = ['gsc', 'a8', 'kdp', 'rakuten', 'note'];
const LOGIN_SOURCES = [...WEEKLY_SOURCES, 'x'];
/** measurement-collect-local.sh が、別の取得が動いているので始めなかったときの終了コード (EX_TEMPFAIL) */
const BUSY = 75;
/** 取得の直前に毎回、権限の再確認が要る取得元。開いて確かめ、切れていなければ何も聞かれない */
const REAUTH_BEFORE_COLLECT = new Set(['note']);

const rowOf = (status, source) => status.services.find((r) => (source === 'gsc' ? r.id === 'gsc-ui' : r.id === source));

/** 1 取得元を、取得と同じ経路で確かめる。relogin のときだけ、切れていれば資格情報で 1 回入り直す */
export async function checkSource(source, { root, relogin = false, probe = probeGscLogin, login = refresh }) {
  if (source === 'gsc') {
    const result = await probe({ root });
    recordAuthEvent(root, { source, kind: 'verify', outcome: result.status });
    return { source, status: result.status, reason: result.reason };
  }
  try {
    // 入り直しの結果と確認の結果は refresh() が記録する
    const result = await login(source, { root, headed: false, waitHuman: false, verifyOnly: !relogin });
    return { source, status: result.cause ?? result.status, reason: result.reason ?? null };
  } catch (error) { return { source, status: errorState(String(error?.message)), reason: null }; }
}

/** 取得元を 1 つずつ確かめる。1 つの失敗でほかを止めない */
export async function checkSources(sources, options) {
  const results = [];
  for (const source of sources) results.push(await checkSource(source, options));
  return results;
}

/** 取得元の中の範囲 (note の売上) だけが取れていない */
const scopeFailed = (row) => row.scopes.some((s) => s.ok === false);

/**
 * 何をするかを決める純粋関数。
 * @param {any} status buildAuthStatus の戻り値
 * @param {{ sources?: string[], required?: boolean }} request
 */
export function recoverPlan(status, { sources = [], required = false }) {
  const chosen = required
    ? WEEKLY_SOURCES.filter((s) => { const r = rowOf(status, s); return r && (r.who === 'owner' || r.state === 'rejected' || r.state === 'expired' || r.consecutiveFailures > 0 || scopeFailed(r) || r.ledgerFailed); })
    : LOGIN_SOURCES.filter((s) => sources.includes(s));
  return chosen.map((source) => {
    const row = rowOf(status, source);
    // 失敗して止まっている計測だけ。前回の取得が成功し、範囲も欠けていなければ取り直さない
    const collect = Object.hasOwn(SOURCES, source) && (row.consecutiveFailures > 0 || row.scope === 'revenue' || scopeFailed(row) || row.ledgerFailed);
    const login = !['valid', 'network_error', 'service_outage'].includes(row.state) || (collect && REAUTH_BEFORE_COLLECT.has(source));
    return { source, label: row.label, state: row.state, login, collect, writes: row.writes };
  });
}

/** 本人のログイン。Google は素の Chrome、ほかは refresh-session.mjs の --wait-human。どちらも入れたと確かめてから 0 で終わる */
export const loginCommand = (source) => source === 'gsc'
  ? { command: 'npm', args: ['run', '--silent', 'google-admin:login', '--', '--if-expired', '--wait'] }
  : { command: process.execPath, args: ['packages/ops/src/measurement/refresh-session.mjs', source, '--wait-human'] };

/** @returns {[string, string[]]} */
const collectCommand = (args) => ['bash', ['scripts/scheduled/measurement-collect-local.sh', ...args]];

/**
 * @param {{ root: string, plan: ReturnType<typeof recoverPlan>, collect?: boolean, resume?: boolean, run?: (command: string, args: string[], env?: Record<string, string>) => number, log?: (line: string) => void, newRunId?: () => string }} options
 *   resume = 反映の途中で止まった回が残っている。run はテスト用で、終了コードを返す
 */
export function recover({ root, plan, collect = true, resume = false, log = console.log, newRunId = () => String(Date.now()),
  run = (command, args, env = {}) => spawnSync(command, args, { cwd: root, stdio: 'inherit', env: { ...process.env, [LOCK_ENV]: '1', ...env } }).status ?? 1 }) {
  const release = acquireAuthLock(root);
  if (!release) { log('別の認証の処理が動いているので何もしない'); return { ok: false, locked: true, results: [] }; }
  try {
    // 取得はできていて反映だけが残っている回は、ログインも取得もやり直さずに続きから進める
    let resumed = null;
    if (resume) {
      log('前回取得した記録の反映が終わっていないので、続きから反映する');
      const [command, args] = collectCommand(['--resume']);
      resumed = run(command, args) === 0;
      log(resumed ? '前回の記録を反映した' : '前回の記録をまだ反映できない。通信と GitHub のログイン (gh auth status) を確かめてから、もう一度実行する');
      // 新しい取得を始めると、反映していない記録を上書きしうる。ログインも求めずに止める
      if (!resumed) return { ok: false, locked: false, results: [], resumed, collected: null, outcome: null };
    }
    const results = plan.map((item) => {
      if (!item.login) { log(`${item.label}: 入れているので、ログインの画面は開かない`); return { ...item, loggedIn: true }; }
      log(`${item.label}: 入れるかを確かめる。ログインが要れば窓を前に出すので、そこで入り直してください (最大 10 分待つ)`);
      const login = loginCommand(item.source);
      const loggedIn = run(login.command, login.args) === 0;
      log(`${item.label}: ${loggedIn ? '入れたことを確かめた' : '入れなかった。ほかのサービスは続ける'}`);
      return { ...item, loggedIn };
    });
    const targets = results.filter((r) => r.loggedIn && r.collect).map((r) => r.source);
    let outcome = null;
    if (collect && targets.length) {
      log(`前回失敗した計測だけを取り直す: ${targets.join('・')}`);
      const runId = newRunId();
      const [command, args] = collectCommand(targets);
      // 終了コードは、対象でない取得元が失敗のままでも 0 にならない。対象の成否は、この回の記録だけで決める
      const exit = run(command, args, { STATS47_RUN_ID: runId });
      outcome = runResult(readAuthEvents(root), runId, targets);
      if (exit === BUSY) log('週次の取得が動いているので、取り直しは始めなかった。終わってからもう一度実行する');
      else if (outcome.ok) log(`取り直しが終わり、記録を GitHub へ反映した${exit === 0 ? '' : '。対象ではない取得元に失敗が残っている (npm run auth:status)'}`);
      else {
        log(outcome.collected ? '取得はできたが、保存か反映が終わっていない。もう一度同じコマンドを実行すると続きから進む:' : '取り直しに失敗したものがある:');
        for (const problem of outcome.problems) log(`  - ${problem}`);
      }
      if (outcome.noticeFailed) log('失敗を知らせる Issue の更新だけができなかった。計測の記録には影響しない');
    }
    // 管理画面の状態を、いまの結果で書き直す (条件を満たした失敗印もここで消える)。取得や投稿はしない
    if (results.some((r) => r.login) || outcome || resume) run(process.execPath, ['packages/ops/src/measurement/session-preflight.mjs', '--write']);
    if (results.some((r) => r.writes && r.loggedIn && r.login)) log('投稿・広告の申請・出品は、自動では再実行しない。必要なら別に承認して実行する');
    return { ok: results.every((r) => r.loggedIn) && (!outcome || outcome.ok), locked: false, results, resumed, collected: outcome ? outcome.ok : null, outcome };
  } finally { release(); }
}

/** 直近の取得でログインだけが原因だったものを抽出。投稿、期限だけの警告、古い回は再実行しない。 */
export function interruptedSources(events, recovered, now = Date.now()) {
  const retryable = new Set(['auth_required', 'session_missing', 'session_expired', 'verification_required', 'reports_auth_required']);
  return WEEKLY_SOURCES.filter(source => {
    if (!recovered.includes(source)) return false;
    const mine = events.filter(e => e.source === source);
    const last = mine.filter(e => e.kind === 'collect').at(-1);
    const age = now - Date.parse(last?.at);
    if (!last?.runId || !(age >= 0 && age < 7 * 86400000)) return false;
    const same = mine.filter(e => e.runId === last.runId);
    return !same.some(e => e.kind === 'auto-resume') && same.some(e => e.kind === 'collect' && retryable.has(e.outcome));
  });
}

/** 呼出元が認証ロックを保持している間に、取得と保存だけを既存の復旧経路へ渡す。 */
export function resumeRecovered(root, recovered, { events = readAuthEvents(root), pending = readPending(), execute = recover } = {}) {
  const sources = interruptedSources(events, recovered);
  if (!sources.length) return true;
  if (pending) {
    console.error('前回の記録が未反映のため取り直しを保留。npm run auth:recover -- --required で再開');
    return false;
  }
  const plan = sources.map(source => {
    const runId = events.filter(e => e.source === source && e.kind === 'collect').at(-1).runId;
    recordAuthEvent(root, { source, kind: 'auto-resume', outcome: 'start', runId });
    return { source, label: source, state: 'valid', login: false, collect: true, writes: false };
  });
  return execute({ root, plan, log: line => console.error(line) }).ok;
}

const USAGE = 'Usage: auth-cli.mjs status [--json|--metrics|--compare YYYY-MM-DD] | verify SOURCE... | check | recover SOURCE...|--required [--dry-run] [--no-collect]  (SOURCE: gsc | a8 | kdp | rakuten | note | x)';

/** @param {string[]} argv */
async function main(argv) {
  const [command, ...args] = argv;
  const rootAt = args.indexOf('--root');
  const root = resolve(rootAt < 0 ? fileURLToPath(new URL('../../../../', import.meta.url)) : args[rootAt + 1]);
  const compareAt = args.indexOf('--compare');
  const compare = compareAt < 0 ? null : args[compareAt + 1] ?? '';
  if (compare !== null && !Number.isFinite(Date.parse(`${compare}T00:00:00+09:00`))) { console.error(USAGE); return 2; }
  const sources = args.filter((a, i) => !a.startsWith('--') && ![rootAt, compareAt].some((at) => at >= 0 && i === at + 1));
  const unknown = sources.filter((s) => !LOGIN_SOURCES.includes(s));
  const known = new Set(['--root', '--json', '--metrics', '--compare', '--required', '--dry-run', '--no-collect']);
  if (unknown.length || args.some((a) => a.startsWith('--') && !known.has(a))) {
    const service = readAuthServices(root).find((s) => unknown.includes(s.id));
    console.error(service ? `${service.label}: ここからは復旧できない。${service.human}` : USAGE);
    return 2;
  }
  if (command === 'status') {
    const status = buildAuthStatus({ root, compare });
    if (status.comparison && !args.includes('--json')) { console.log(formatAuthComparison(status.comparison.before, status.comparison.after, compare)); return 0; }
    console.log(args.includes('--json') ? JSON.stringify(status, null, 2) : args.includes('--metrics') ? formatAuthMetrics(status.metrics) : formatAuthStatus(status));
    return 0;
  }
  if (command === 'check' || (command === 'verify' && sources.length)) {
    const release = await waitForAuthLock(root, command === 'check' ? 15 * 60000 : 0);
    if (!release) { console.log('別の認証の処理が動いているので、確かめなかった'); return 1; }
    let results;
    try {
      results = await checkSources(command === 'check' ? WEEKLY_SOURCES : sources, { root, relogin: command === 'check' });
      if (command === 'check') {
        process.env[LOCK_ENV] = '1';
        if (!resumeRecovered(root, results.filter(r => r.status === 'ok').map(r => r.source))) return 1;
      }
    } finally { release(); }
    for (const r of results) console.log(JSON.stringify(r));
    // 結果の通知は、続けて回る session-preflight.mjs がまとめて出す。check は確かめ終われば 0
    return command === 'check' || results.every((r) => r.status === 'ok') ? 0 : 1;
  }
  if (command === 'recover' && (sources.length || args.includes('--required'))) {
    const status = buildAuthStatus({ root });
    const plan = recoverPlan(status, { sources, required: args.includes('--required') });
    const resume = status.unsaved !== null;
    if (!plan.length && !resume) { console.log('直す必要のあるサービスは無い'); return 0; }
    if (args.includes('--dry-run')) { if (resume) console.log('前回の記録: 反映の続きから進める (ログインも取得もしない)'); for (const p of plan) console.log(`${p.label}: ${p.login ? '本人が入り直す' : '入れている'} / ${p.collect ? '計測を取り直す' : '取り直しは不要'}`); return 0; }
    return recover({ root, plan, resume, collect: !args.includes('--no-collect') }).ok ? 0 : 1;
  }
  console.error(USAGE);
  return 2;
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => { console.error(String(error?.message ?? error).split('\n')[0]); process.exitCode = 1; });
}
