#!/usr/bin/env node
/**
 * auth-cli.mjs — 認証の確認と復旧の入口 (`npm run auth:status | auth:verify | auth:recover`)。
 *
 *   status                状態の一覧 (ブラウザを開かない)。--metrics で成績の表、--json で JSON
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
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readAuthEvents, recordAuthEvent } from './auth-events.mjs';
import { formatAuthMetrics } from './auth-metrics.mjs';
import { buildAuthStatus, formatAuthStatus, readAuthServices } from './auth-status.mjs';
import { probeGscLogin } from './gsc-login-probe.mjs';
import { errorState, refresh } from './refresh-session.mjs';
import { SOURCES } from './sources.mjs';

/** 土曜の取得に要る取得元。note は売上の再確認が約 30 分で切れるので最後 */
export const WEEKLY_SOURCES = ['gsc', 'a8', 'kdp', 'rakuten', 'note'];
const LOGIN_SOURCES = [...WEEKLY_SOURCES, 'x'];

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

/**
 * 何をするかを決める純粋関数。
 * @param {any} status buildAuthStatus の戻り値
 * @param {{ sources?: string[], required?: boolean }} request
 */
export function recoverPlan(status, { sources = [], required = false }) {
  const chosen = required
    ? WEEKLY_SOURCES.filter((s) => { const r = rowOf(status, s); return r && (r.who === 'owner' || r.state === 'rejected' || r.state === 'expired' || r.consecutiveFailures > 0); })
    : LOGIN_SOURCES.filter((s) => sources.includes(s));
  return chosen.map((source) => {
    const row = rowOf(status, source);
    const login = row.state !== 'valid' && row.state !== 'network_error' && row.state !== 'service_outage';
    // 失敗して止まっている計測だけ。前回の取得が成功し、範囲も欠けていなければ取り直さない
    const collect = Object.hasOwn(SOURCES, source) && (row.consecutiveFailures > 0 || row.scope === 'revenue');
    return { source, label: row.label, state: row.state, login, collect, writes: row.writes };
  });
}

function acquireLock(root) {
  const dir = join(root, '.local/locks/auth-recover.lock');
  mkdirSync(join(root, '.local/locks'), { recursive: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    try { mkdirSync(dir); writeFileSync(join(dir, 'pid'), String(process.pid)); return () => rmSync(dir, { recursive: true, force: true }); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    const pid = (() => { try { return Number(readFileSync(join(dir, 'pid'), 'utf8')); } catch { return 0; } })();
    try { if (pid) { process.kill(pid, 0); return null; } } catch (error) { if (error.code !== 'ESRCH') return null; }
    rmSync(dir, { recursive: true, force: true });
  }
  return null;
}

/** 本人のログイン。Google は素の Chrome、ほかは refresh-session.mjs の --wait-human。どちらも入れたと確かめてから 0 で終わる */
export const loginCommand = (source) => source === 'gsc'
  ? { command: 'npm', args: ['run', '--silent', 'google-admin:login', '--', '--if-expired', '--wait'] }
  : { command: process.execPath, args: ['packages/ops/src/measurement/refresh-session.mjs', source, '--wait-human'] };

/**
 * @param {{ root: string, plan: ReturnType<typeof recoverPlan>, collect?: boolean, run?: (command: string, args: string[]) => number, log?: (line: string) => void }} options
 *   run はテスト用。終了コードを返す
 */
export function recover({ root, plan, collect = true, log = console.log,
  run = (command, args) => spawnSync(command, args, { cwd: root, stdio: 'inherit' }).status ?? 1 }) {
  const release = acquireLock(root);
  if (!release) { log('別の復旧が動いているので何もしない'); return { ok: false, locked: true, results: [] }; }
  try {
    const results = plan.map((item) => {
      if (!item.login) { log(`${item.label}: 入れているので、ログインの画面は開かない`); return { ...item, loggedIn: true }; }
      log(`${item.label}: 入れるかを確かめる。ログインが要れば窓を前に出すので、そこで入り直してください (最大 10 分待つ)`);
      const login = loginCommand(item.source);
      const loggedIn = run(login.command, login.args) === 0;
      log(`${item.label}: ${loggedIn ? '入れたことを確かめた' : '入れなかった。ほかのサービスは続ける'}`);
      return { ...item, loggedIn };
    });
    const targets = results.filter((r) => r.loggedIn && r.collect).map((r) => r.source);
    let collected = null;
    if (collect && targets.length) {
      log(`前回失敗した計測だけを取り直す: ${targets.join('・')}`);
      const since = new Date().toISOString();
      // 終了コードは、今回の対象でない取得元が失敗のままでも 0 にならない。対象の結果は取得の記録で見る
      const passed = (source) => readAuthEvents(root).some((e) => e.source === source && e.kind === 'collect' && e.outcome === 'ok' && e.at >= since);
      collected = run('bash', ['scripts/scheduled/measurement-collect-local.sh', ...targets]) === 0 || targets.every(passed);
      log(collected ? '取り直しが終わった' : '取り直しに失敗したものがある。npm run auth:status で見る');
    }
    // 管理画面の状態を、いまの結果で書き直す (条件を満たした失敗印もここで消える)。取得や投稿はしない
    if (results.some((r) => r.login) || collected !== null) run(process.execPath, ['packages/ops/src/measurement/session-preflight.mjs', '--write']);
    if (results.some((r) => r.writes && r.loggedIn && r.login)) log('投稿・広告の申請・出品は、自動では再実行しない。必要なら別に承認して実行する');
    return { ok: results.every((r) => r.loggedIn) && collected !== false, locked: false, results, collected };
  } finally { release(); }
}

const USAGE = 'Usage: auth-cli.mjs status [--json|--metrics] | verify SOURCE... | check | recover SOURCE...|--required [--dry-run] [--no-collect]  (SOURCE: gsc | a8 | kdp | rakuten | note | x)';

/** @param {string[]} argv */
async function main(argv) {
  const [command, ...args] = argv;
  const rootAt = args.indexOf('--root');
  const root = resolve(rootAt < 0 ? fileURLToPath(new URL('../../../../', import.meta.url)) : args[rootAt + 1]);
  const sources = args.filter((a, i) => !a.startsWith('--') && (rootAt < 0 || i !== rootAt + 1));
  const unknown = sources.filter((s) => !LOGIN_SOURCES.includes(s));
  const known = new Set(['--root', '--json', '--metrics', '--required', '--dry-run', '--no-collect']);
  if (unknown.length || args.some((a) => a.startsWith('--') && !known.has(a))) {
    const service = readAuthServices(root).find((s) => unknown.includes(s.id));
    console.error(service ? `${service.label}: ここからは復旧できない。${service.human}` : USAGE);
    return 2;
  }
  if (command === 'status') {
    const status = buildAuthStatus({ root });
    console.log(args.includes('--json') ? JSON.stringify(status, null, 2) : args.includes('--metrics') ? formatAuthMetrics(status.metrics) : formatAuthStatus(status));
    return 0;
  }
  if (command === 'check' || (command === 'verify' && sources.length)) {
    const results = await checkSources(command === 'check' ? WEEKLY_SOURCES : sources, { root, relogin: command === 'check' });
    for (const r of results) console.log(JSON.stringify(r));
    // 結果の通知は、続けて回る session-preflight.mjs がまとめて出す。check は確かめ終われば 0
    return command === 'check' || results.every((r) => r.status === 'ok') ? 0 : 1;
  }
  if (command === 'recover' && (sources.length || args.includes('--required'))) {
    const plan = recoverPlan(buildAuthStatus({ root }), { sources, required: args.includes('--required') });
    if (!plan.length) { console.log('直す必要のあるサービスは無い'); return 0; }
    if (args.includes('--dry-run')) { for (const p of plan) console.log(`${p.label}: ${p.login ? '本人が入り直す' : '入れている'} / ${p.collect ? '計測を取り直す' : '取り直しは不要'}`); return 0; }
    return recover({ root, plan, collect: !args.includes('--no-collect') }).ok ? 0 : 1;
  }
  console.error(USAGE);
  return 2;
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => { console.error(String(error?.message ?? error).split('\n')[0]); process.exitCode = 1; });
}
