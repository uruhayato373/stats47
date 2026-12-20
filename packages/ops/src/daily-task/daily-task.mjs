#!/usr/bin/env node
/**
 * daily-task.mjs — この Mac の毎日の定期実行を 1 本にまとめた入口 (2026-11-30)。
 *
 * 起こすのは Claude のスケジュール済みタスク「【毎朝】stats47 毎日のまとめ」(stats47-daily) だけで、
 * scripts/scheduled/daily-task.sh がここを呼ぶ (2026-12-03 に launchd の登録をやめた)。
 * 起動されるたびに「時刻を過ぎていて、まだ回していない枠」を選んで回す。
 *
 *   09:00 morning    切れたセッションの入り直し → セッションの事前確認 → ローカルの掃除 → 朝の要約
 *
 * Threads の補充・X の公開済み確認・SNS 画像の週次確認は、SNS を投稿方針の整理まで止めたので配線から外した
 * (2026-12-03 オーナー判断。スクリプトは scripts/scheduled/ に残る)。
 *
 * 12月の限定実験だけ、期間中は事前確認の後に公開照合・反応・国内流入の記録を行う。投稿処理は呼ばない。
 *
 * 約束:
 *   - 段は 1 つずつ別のプロセスで回す。1 段が失敗・時間切れ・起動不能でも次の段へ進む
 *   - 眠っていて逃した枠は、次に起動したときに 1 回だけ回す (同じ段が重なったら 1 回にまとめる)
 *   - 1 回の実行の最後に、記録を 1 行 (.local/daily-task/runs.jsonl) と macOS の通知を 1 通だけ出す。
 *     段の中のスクリプトが出す通知は STATS47_NOTICE_FILE に溜めさせ、最後の 1 通へまとめる
 *   - 中身は既存のスクリプト (scripts/scheduled/*.sh) を呼ぶだけで、処理をここへ写さない。Claude は呼ばない
 *
 * Usage: daily-task.mjs [--slot ID|HH:MM] [--dry-run]
 *   引数なし        いまの時刻で、まだ回していない枠を回す
 *   --slot ID       その枠だけを回す (手動)。ID: morning (09:00 などの時刻でもよい)
 *   --dry-run       回す段を表示するだけ (実行・記録・通知をしない)
 *   終了コード: 0 = 全段成功か回す枠なし / 1 = 失敗した段がある / 2 = 引数の誤り
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pilotDay } from '../sns/lib/ig-pilot.cjs';
import { activeDay } from '../sns/lib/x-pilot.mjs';
import { jstDateOf } from '../metrics/periods.mjs';
import { summaryAttention } from './morning-summary.mjs';
import { RECORD_FILE } from './record.mjs';
import { recordAuthEvent } from '../measurement/auth-events.mjs';
import { NOTIFY_FILE, withdrawNotices } from '../measurement/auth-notify.mjs';

/** 残す記録の行数 */
export const RECORD_KEEP = 400;
/** 1 段の上限。止まった段が後ろの段と次の枠をふさがないための天井で、所要時間の見積もりではない */
export const STEP_TIMEOUT_MS = 60 * 60000;
/** launchd が時刻よりわずかに早く起こしても、その枠を選ぶための幅 */
const TOLERANCE_MS = 60000;
/** 実行中に次の枠の時刻を過ぎていたら、続けて回す回数の上限 */
const MAX_ROUNDS = 3;

/**
 * 枠。時刻は Mac の現地時刻 (日本時間) で、Claude のスケジュール済みタスク stats47-daily の時刻より前に置く
 * (タスクが 09:00 過ぎに起こせば、その日の分として回る)。steps はその枠の日付から段の ID を返す。
 */
/** 土曜の取得に要る認証を、同じ経路で実際に確かめる曜日 (5 = 金曜) */
export const AUTH_CHECK_DAY = 5;
export const SLOTS = [
  { id: 'morning', hour: 9, minute: 0, label: '朝の確認',
    // 金曜だけ、土曜の取得に要る全部を同じ経路で確かめる (無人の取得の前に本人が入り直せるように)。切れていればこの段が 1 回だけ
    // 入り直すので、毎朝の入り直しの段は回さない。結果は続く session-preflight が状態にまとめて 1 通で知らせる
    steps: (day) => [day.getDay() === AUTH_CHECK_DAY ? 'auth-check' : 'session-relogin', 'session-preflight',
      ...(activeDay(jstDateOf(day)) ? ['x-pilot'] : []),
      ...(pilotDay(jstDateOf(day)) ? ['ig-pilot'] : []),
      ...(jstDateOf(day)>='2027-01-03' && jstDateOf(day)<='2027-01-13' ? ['sns-next-week'] : []),
      'local-resources', 'morning-summary'] },
];

/** 段。既存のスクリプトを呼ぶだけ。capture: 'summary' の段は標準出力の JSON を記録の summary に入れる */
export function buildSteps(root) {
  const sh = (name, ...args) => ['bash', join(root, 'scripts/scheduled', name), ...args];
  const node = (file, ...args) => [process.execPath, join(root, file), ...args];
  return {
    'session-relogin': { label: '切れたセッションの入り直し (a8・kdp・note)', argv: node('packages/ops/src/measurement/relogin-expired.mjs') },
    'session-preflight': { label: '保存済みセッションの事前確認', argv: sh('session-preflight.sh') },
    'auth-check': { label: '土曜の取得に要るログインの事前確認 (金曜)', argv: node('packages/ops/src/measurement/auth-cli.mjs', 'check') },
    'ig-pilot': { label: 'Instagram限定リールの公開・7日後の反応・国内流入', argv: node('packages/ops/src/sns/measure-ig-pilot.mjs', '--daily') },
    'sns-next-week': { label: 'SNS初週の結果から次の７日分を制作・審査（予約なし）', argv: [process.execPath,'--env-file-if-exists=.env.local','--import','tsx',join(root,'packages/ops/src/sns/prepare-next-week.mjs'),'--daily'] },
    'x-pilot': { label: 'X地図14件の公開・7日後の反応・国内流入', argv: node('packages/ops/src/sns/measure-x-pilot.mjs', '--daily') },
    'local-resources': { label: 'ローカルの掃除と容量の点検', argv: sh('local-resources.sh', 'run') },
    'morning-summary': { label: '朝の要約 (CI・アラート・期日・承認待ち)', argv: node('packages/ops/src/daily-task/morning-summary.mjs', '--json'), capture: 'summary' },
  };
}

const pad = (n) => String(n).padStart(2, '0');
const slotTime = (slot) => `${pad(slot.hour)}:${pad(slot.minute)}`;
const localStamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const firstLine = (error) => String(error?.message ?? error).split('\n')[0].slice(0, 200);

/** その枠の、now 以前で最も新しい時刻 (今日の時刻をまだ過ぎていなければ昨日) */
export function lastOccurrence(slot, now) {
  const at = new Date(now);
  at.setHours(slot.hour, slot.minute, 0, 0);
  if (at.getTime() > now.getTime()) at.setDate(at.getDate() - 1);
  return at;
}

/** 記録から、枠ごとに「どの時刻の分まで回したか」を出す (ミリ秒) */
export function coveredBySlot(records) {
  const covered = {};
  for (const record of records) {
    for (const s of record.slots ?? []) {
      const at = Date.parse(s.occurrence);
      if (Number.isFinite(at) && at > (covered[s.id] ?? 0)) covered[s.id] = at;
    }
  }
  return covered;
}

function planOf(entries, dayOf) {
  const steps = [];
  for (const entry of entries) for (const id of entry.slot.steps(dayOf(entry))) if (!steps.includes(id)) steps.push(id);
  return { slots: entries.map(({ slot, occurrence }) => ({ id: slot.id, occurrence: occurrence.toISOString() })), steps };
}

/** いまの時刻で、まだ回していない枠と、その段 (重なる段は 1 回にまとめる)。曜日はその枠の時刻の日付で決める */
export function planRun(now, covered = {}) {
  const ref = new Date(now.getTime() + TOLERANCE_MS);
  const due = SLOTS.map((slot) => ({ slot, occurrence: lastOccurrence(slot, ref) }))
    .filter(({ slot, occurrence }) => (covered[slot.id] ?? 0) < occurrence.getTime());
  return planOf(due, (entry) => entry.occurrence);
}

/** 手動: 指定した枠だけ。曜日は実行した日で決める。見つからなければ null */
export function planSlot(slotId, now) {
  const slot = SLOTS.find((s) => s.id === slotId || slotTime(s) === slotId);
  if (!slot) return null;
  return planOf([{ slot, occurrence: lastOccurrence(slot, now) }], () => now);
}

let runningChild = null;

/**
 * 1 つのコマンドを別のプロセスグループで回す。時間切れのときは子孫ごと止める (ラッパーの bash だけを止めて
 * ブラウザを残さないため)。起動できなくても reject しない。
 * @returns {Promise<{ rc: number | null, signal?: string | null, timedOut?: boolean, stdout: string, error?: string }>}
 */
export function runCommand(argv, { env = process.env, cwd = undefined, timeoutMs = STEP_TIMEOUT_MS, capture = false } = {}) {
  return new Promise((done) => {
    let stdout = '';
    let timedOut = false;
    let child;
    try {
      child = spawn(argv[0], argv.slice(1), { cwd, env, detached: true, stdio: ['ignore', capture ? 'pipe' : 'inherit', 'inherit'] });
    } catch (error) {
      done({ rc: null, stdout, error: firstLine(error) });
      return;
    }
    runningChild = child;
    const killGroup = (signal) => { try { process.kill(-child.pid, signal); } catch { /* もう終わっている */ } };
    const timer = setTimeout(() => {
      timedOut = true;
      killGroup('SIGTERM');
      setTimeout(() => killGroup('SIGKILL'), 5000).unref();
    }, timeoutMs);
    const finish = (result) => {
      clearTimeout(timer);
      if (runningChild === child) runningChild = null;
      done({ timedOut, stdout, ...result });
    };
    child.stdout?.on('data', (chunk) => { stdout += chunk; });
    child.on('error', (error) => finish({ rc: null, error: firstLine(error) }));
    child.on('close', (rc, signal) => finish({ rc, signal }));
  });
}

/** 段を順に回す。1 段の失敗・時間切れ・起動不能・定義漏れで止まらない */
export async function runSteps(stepIds, steps, { env = process.env, timeoutMs = STEP_TIMEOUT_MS, run = runCommand } = {}) {
  const results = [];
  for (const id of stepIds) {
    const step = steps[id];
    if (step?.paused) {
      results.push({ id, label: step.label, ok: true, rc: null, detail: `止めている: ${step.paused}`, seconds: 0, paused: true });
      continue;
    }
    const started = Date.now();
    let r;
    try {
      if (!step) throw new Error('段の定義が無い');
      r = await run(step.argv, { env, timeoutMs, capture: Boolean(step.capture) });
    } catch (error) {
      r = { rc: null, stdout: '', error: firstLine(error) };
    }
    const detail = r.timedOut ? `時間切れ (上限 ${Math.round(timeoutMs / 60000)} 分)` : r.error ?? (r.signal ? `signal ${r.signal}` : null);
    const result = { id, label: step?.label ?? id, ok: r.rc === 0 && !r.timedOut && !r.error, rc: r.rc ?? null, detail, seconds: Math.round((Date.now() - started) / 1000) };
    if (step?.capture) {
      try { result.captured = { [step.capture]: JSON.parse(r.stdout) }; } catch { if (result.ok) Object.assign(result, { ok: false, detail: '出力の JSON を読めなかった' }); }
    }
    results.push(result);
  }
  return results;
}

/**
 * 最後の 1 通の文。失敗した段・朝の要約で見るべきもの・段のスクリプトが出そうとした通知を並べ、何も無ければ「異常なし」。
 * 承認待ちの枚数は状態の報告で、異常には数えない。
 */
export function notificationText({ steps, notices = [], summary = null }) {
  const failed = steps.filter((s) => !s.ok);
  const lines = [
    failed.length ? `失敗: ${failed.map((s) => `${s.label}${s.detail ? ` (${s.detail})` : s.rc !== null ? ` (rc=${s.rc})` : ''}`).join('・')}` : null,
    // 200 字で切られるので、本人の操作が要るもの (ログインなど) を朝の要約より先に置く
    ...notices,
    ...summaryAttention(summary),
  ].filter(Boolean);
  const waiting = Number.isInteger(summary?.waitingApproval) ? `承認待ち ${summary.waitingApproval} 枚` : null;
  if (!lines.length) return waiting ? `異常なし (${waiting})` : '異常なし';
  return [...lines, waiting].filter(Boolean).join(' / ');
}

export function readRecords(file) {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).flatMap((line) => {
    try { return [JSON.parse(line)]; } catch { return []; }
  });
}

function writeRecords(file, records) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${records.slice(-RECORD_KEEP).map((r) => JSON.stringify(r)).join('\n')}\n`);
}

/** macOS の通知 (Mac 以外は標準エラー)。通知は 200 字で切り、全文は記録に残す */
export function notifyMac(message) {
  const text = String(message).replace(/[\u0000-\u001f]+/g, ' ').slice(0, 200);
  if (process.platform !== 'darwin') { console.error(`[stats47 日次タスク] ${text}`); return true; }
  try {
    execFileSync('osascript', ['-e', 'on run argv', '-e', 'display notification (item 1 of argv) with title "stats47 日次タスク"', '-e', 'end run', text]);
    return true;
  } catch { return false; /* 通知は補助。記録は残っている */ }
}

/** 最後の 1 通を出せなかったら、その中のログインの通知を次の回に出し直す */
function withdrawAuthNotices(root, since) {
  const file = join(root, NOTIFY_FILE);
  try { writeFileSync(file, `${JSON.stringify(withdrawNotices(JSON.parse(readFileSync(file, 'utf8')), since), null, 2)}\n`, { mode: 0o600 }); } catch { /* 控えが無ければ次の回に出る */ }
}

export function formatPlan(plan, steps, { mode, now }) {
  if (!plan.slots.length) return `日次タスク (${mode}) ${localStamp(now)}: 回す枠なし (時刻を過ぎた枠はすべて回してある)`;
  const slotLine = (s) => { const slot = SLOTS.find((x) => x.id === s.id); return `${s.id} (${slotTime(slot)} ${slot.label}・${localStamp(new Date(s.occurrence))} の分)`; };
  return [
    `日次タスク (${mode}) ${localStamp(now)}`,
    `枠: ${plan.slots.map(slotLine).join(' / ')}`,
    ...plan.steps.map((id, i) => `  ${i + 1}. ${id} — ${steps[id]?.label ?? '段の定義が無い'}\n       ${(steps[id]?.argv ?? []).join(' ')}`),
  ].join('\n');
}

/**
 * 1 回の実行。枠を選び、段を回し、記録 1 行と通知 1 通で終わる。
 * @param {{ root: string, slotId?: string | null, dryRun?: boolean, now?: () => Date, steps?: ReturnType<typeof buildSteps>,
 *   run?: typeof runCommand, notify?: (text: string) => boolean | void, timeoutMs?: number, out?: (line: string) => void }} options
 *   now・steps・run・notify はテスト用
 */
export async function runDailyTask({ root, slotId = null, dryRun = false, now = () => new Date(), steps = buildSteps(root),
  run = runCommand, notify = notifyMac, timeoutMs = STEP_TIMEOUT_MS, out = console.log }) {
  const recordFile = join(root, RECORD_FILE);
  const records = readRecords(recordFile);
  const covered = coveredBySlot(records);
  const startedAt = now();
  const mode = slotId ? 'manual' : 'auto';
  let plan = slotId ? planSlot(slotId, startedAt) : planRun(startedAt, covered);
  if (!plan) throw new Error(`unknown_slot: ${slotId} (${SLOTS.map((s) => s.id).join(' | ')})`);
  if (dryRun) {
    out(`${formatPlan(plan, steps, { mode: `${mode}・dry-run`, now: startedAt })}\n(dry-run: 実行・記録・通知をしない)`);
    return { exitCode: 0, plan, record: null };
  }
  if (!plan.slots.length) {
    out(formatPlan(plan, steps, { mode, now: startedAt }));
    return { exitCode: 0, plan, record: null };
  }

  const noticeDir = mkdtempSync(join(tmpdir(), 'stats47-daily-task-'));
  const noticeFile = join(noticeDir, 'notices.txt');
  const env = { ...process.env, STATS47_NOTICE_FILE: noticeFile };
  const ranSlots = [];
  const results = [];
  let crashed = null;
  try {
    for (let round = 0; round < MAX_ROUNDS && plan.slots.length; round++) {
      out(formatPlan(plan, steps, { mode, now: now() }));
      for (const s of plan.slots) { ranSlots.push(s); covered[s.id] = Math.max(covered[s.id] ?? 0, Date.parse(s.occurrence)); }
      results.push(...await runSteps(plan.steps, steps, { env, timeoutMs, run }));
      // 回している間に次の枠の時刻を過ぎていたら、続けて回す (手動は指定の枠だけ)
      plan = slotId ? { slots: [], steps: [] } : planRun(now(), covered);
    }
  } catch (error) {
    // 段の失敗は runSteps が受ける。ここへ来るのは本体の不具合で、それでも記録と通知は出す
    crashed = firstLine(error);
  }
  let notices = [];
  try { notices = existsSync(noticeFile) ? readFileSync(noticeFile, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean) : []; } catch { /* 読めなければ無し */ }
  rmSync(noticeDir, { recursive: true, force: true });
  const summary = results.find((r) => r.captured?.summary)?.captured.summary ?? null;
  const stepResults = results.map(({ captured, ...rest }) => rest);
  let notification = notificationText({ steps: stepResults, notices: crashed ? [`日次タスクの本体が止まった (${crashed})`, ...notices] : notices, summary });
  const record = { schemaVersion: 1, at: startedAt.toISOString(), finishedAt: now().toISOString(), mode, slots: ranSlots,
    steps: stepResults, notices, summary, ok: !crashed && stepResults.every((s) => s.ok), notification, ...(crashed ? { error: crashed } : {}) };
  try { writeRecords(recordFile, [...records, record]); } catch (error) { notification = `${notification} / 記録を書けなかった (${firstLine(error)})`; }
  out(`通知: ${notification}`);
  let delivered = false;
  try { delivered = notify(notification) !== false; } catch { /* 通知は補助 */ }
  recordAuthEvent(root, { source: 'mac', kind: 'notify', outcome: delivered ? 'ok' : 'failed' });
  if (!delivered) withdrawAuthNotices(root, record.at);
  return { exitCode: record.ok ? 0 : 1, plan, record };
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const usage = 'Usage: daily-task.mjs [--slot morning|HH:MM] [--dry-run]';
  const slotAt = args.indexOf('--slot');
  const slotId = slotAt < 0 ? null : args[slotAt + 1] ?? '';
  const unknown = args.filter((a, i) => !['--slot', '--dry-run', '--help'].includes(a) && !(slotAt >= 0 && i === slotAt + 1));
  if (args.includes('--help')) { console.log(usage); process.exit(0); }
  if (unknown.length || (slotAt >= 0 && !planSlot(slotId, new Date()))) { console.error(usage); process.exit(2); }
  // 止められたら、回している段を子孫ごと止めてから終わる (別のプロセスグループなので、放っておくと残る)
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => { if (runningChild?.pid) { try { process.kill(-runningChild.pid, 'SIGTERM'); } catch { /* 終わっている */ } } process.exit(130); });
  }
  const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
  runDailyTask({ root, slotId, dryRun: args.includes('--dry-run') })
    .then(({ exitCode }) => process.exit(exitCode))
    .catch((error) => { console.error(error); process.exit(1); });
}
