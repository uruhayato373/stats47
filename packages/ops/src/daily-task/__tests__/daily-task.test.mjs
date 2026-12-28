import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  SLOTS, buildSteps, coveredBySlot, lastOccurrence, notificationText, planRun, planSlot, readRecords, runDailyTask, runSteps,
} from '../daily-task.mjs';
import { RECORD_FILE } from '../record.mjs';
import { readAuthEvents } from '../../measurement/auth-events.mjs';
import { NOTIFY_FILE } from '../../measurement/auth-notify.mjs';
import { alertIssues, failedRunsLast24h, formatSummary, ghQueries, groupByWorkflow, localDate, morningSummary, summaryAttention, todoSummary } from '../morning-summary.mjs';

/**
 * 日次タスク (Claude のスケジュール済みタスク stats47-daily が毎朝起こす) の枠の選び方と、段の失敗の切り離し。
 * ここのテストは偽のコマンド (sh -c) だけを回す。ログイン・生成・ブラウザ・launchctl・osascript・gh は呼ばない。
 */

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const SCHEDULED = join(REPO, 'scripts/scheduled');
// 時刻は現地時刻で組む (launchd の時刻は現地時刻。テストを動かす端末のタイムゾーンに左右されない)
const at = (day, hour, minute, second = 0) => new Date(2026, 10, day, hour, minute, second); // 2026-11。11-29 は日曜、11-30 は月曜
const coveredUntil = (when) => coveredBySlot([{ slots: SLOTS.map((slot) => ({ id: slot.id, occurrence: lastOccurrence(slot, when).toISOString() })) }]);
const ids = (plan) => plan.slots.map((s) => s.id);
const tmpRoot = () => mkdtempSync(join(tmpdir(), 'daily-task-test-'));
const sh = (script) => ['sh', '-c', script];
/** when までの枠は回してあることにした記録を置く */
function seedCovered(root, when) {
  mkdirSync(join(root, '.local/daily-task'), { recursive: true });
  const slots = SLOTS.map((slot) => ({ id: slot.id, occurrence: lastOccurrence(slot, when).toISOString() }));
  writeFileSync(join(root, RECORD_FILE), `${JSON.stringify({ at: when.toISOString(), slots })}\n`);
}

// ---- 枠の選び方 ----

// 意図: 毎日のことは朝の枠 1 つに集めた (2026-12-03)。SNS (Threads・X・予約画像) は投稿方針の整理まで配線から外した。
test('枠は朝の 1 つだけで、入り直し → 事前確認 → 掃除 → 要約 の順に回す', () => {
  assert.deepEqual(SLOTS.map((s) => s.id), ['morning']);
  assert.deepEqual(ids(planRun(at(30, 9, 0), coveredUntil(at(30, 8, 0)))), ['morning']);
  for (const day of [29, 30]) { // 日曜も平日も同じ段
    assert.deepEqual(planRun(at(day, 9, 0), coveredUntil(at(day, 8, 0))).steps,
      ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary']);
  }
});

// 意図: cookie の期限だけでは取得の失敗を見抜けなかった (2026-12-05・12-12)。土曜の無人の取得の前日だけ、取得と同じ経路で実際に開く。
// 確認は事前確認 (session-preflight) より先に回す。後だと、確かめた結果がその日の状態と通知に載らない。
test('金曜だけ、入り直しの代わりに土曜の取得に要るログインを実際に確かめ、その後で状態にまとめる', () => {
  const friday = 27; // 2026-11-27 は金曜
  assert.equal(at(friday, 9, 0).getDay(), 5);
  assert.deepEqual(planRun(at(friday, 9, 0), coveredUntil(at(friday, 8, 0))).steps,
    ['auth-check', 'session-preflight', 'local-resources', 'morning-summary']);
  assert.ok(!planRun(at(28, 9, 0), coveredUntil(at(28, 8, 0))).steps.includes('auth-check'), '土曜は回さない');
  assert.match(buildSteps(REPO)['auth-check'].argv.join(' '), /auth-cli\.mjs check$/);
});

// 意図: 同じログインで何度起こされても (RunAtLoad・手動の kickstart)、回した枠は次の時刻まで回さない。
test('回した枠は、次の時刻が来るまで選ばない', () => {
  assert.deepEqual(ids(planRun(at(30, 9, 10), coveredUntil(at(30, 9, 5)))), []);
  assert.deepEqual(ids(planRun(at(30, 20, 0), coveredUntil(at(30, 9, 45)))), []);
});

// 意図: 眠っていて朝を何日か逃しても、起きたときに 1 回だけ回す (逃した日の分を重ねて生成しない)。
test('逃した朝は 1 回だけ回す。記録が無い初回も朝の 1 回', () => {
  const plan = planRun(at(30, 22, 0), coveredUntil(at(28, 8, 0)));
  assert.deepEqual(ids(plan), ['morning']);
  assert.equal(new Date(plan.slots[0].occurrence).getTime(), at(30, 9, 0).getTime());
  assert.deepEqual(ids(planRun(at(30, 22, 0), {})), ['morning']);
});

// 意図: わずかに早く起こされても枠を落とさず、その回を記録したあとに同じ枠をもう一度回さない。
test('時刻の少し前に起こされても枠を選び、二重には回さない', () => {
  const early = planRun(at(30, 8, 59, 30), coveredUntil(at(30, 8, 0)));
  assert.deepEqual(ids(early), ['morning']);
  const covered = coveredBySlot([{ slots: early.slots }]);
  assert.ok(!ids(planRun(at(30, 9, 30), { ...coveredUntil(at(30, 8, 0)), ...covered })).includes('morning'));
  // 幅は 1 分。それより前は選ばない
  assert.deepEqual(ids(planRun(at(30, 8, 58, 0), coveredUntil(at(30, 8, 0)))), []);
});

test('手動は指定した枠だけ。時刻でも指定でき、知らない名前は null', () => {
  assert.deepEqual(ids(planSlot('morning', at(30, 10, 0))), ['morning']);
  assert.deepEqual(ids(planSlot('09:00', at(30, 10, 0))), ['morning']);
  assert.equal(planSlot('night', at(30, 10, 0)), null);
});

// 意図: 起こすのは Claude のタスクだけ。launchd の定義が残ると同じ処理が二重に動く。旧登録は uninstall が外す。
test('launchd の日次の定義は無く、daily-task.sh の uninstall が旧登録をすべて外す', () => {
  const plists = readdirSync(SCHEDULED).filter((f) => f.endsWith('.plist')).sort();
  assert.deepEqual(plists, ['com.stats47.kdp-resume-daily.plist']);
  const entry = readFileSync(join(SCHEDULED, 'daily-task.sh'), 'utf8');
  const legacy = entry.match(/^LEGACY=\(([^)]*)\)/m)[1].split(/\s+/).sort();
  assert.deepEqual(legacy, ['daily-task', 'local-resources', 'session-preflight', 'sns-image-review', 'threads-topup', 'x-verify-posted']);
  assert.match(entry, /launchctl bootout/);
  assert.doesNotMatch(entry, /launchctl bootstrap/);
});

// 意図: 中身は既存のスクリプトを呼ぶだけ。呼び先が消えたら、その段だけ毎日落ち続ける。
test('段は実在するスクリプトを呼び、枠が使う段はすべて定義されている', () => {
  const steps = buildSteps(REPO);
  for (const slot of SLOTS) for (const day of [27, 29]) for (const id of slot.steps(at(day, 9, 0))) assert.ok(steps[id], `${slot.id}: ${id}`);
  for (const [id, step] of Object.entries(steps)) {
    const file = step.argv.find((a) => /\.(sh|mjs)$/.test(a));
    assert.ok(file && existsSync(file), `${id}: ${file}`);
  }
  assert.match(steps['session-preflight'].argv.join(' '), /session-preflight\.sh$/);
  assert.match(steps['local-resources'].argv.join(' '), /local-resources\.sh run$/);
  // AI 解説は毎朝作らず、データ更新とランキング公開のときだけ作る (2026-12-07)
  for (const id of ['ai-content', 'threads-topup', 'sns-image-review', 'x-verify-posted']) assert.equal(steps[id], undefined, id);
});

// 意図: オーナーが止めた段 (paused) は回さず、失敗にも数えない。止めた理由を記録に残し、ほかの段は回す。
test('止めている段はコマンドを起動せず、成功扱いで理由だけを記録する', async () => {
  const dir = tmpRoot();
  try {
    const steps = {
      paused: { label: '止めている段', argv: sh(`touch "${dir}/ran"`), paused: '方針の整理まで' },
      last: { label: '最後', argv: sh(`echo 2 >> "${dir}/order"`) },
    };
    const results = await runSteps(['paused', 'last'], steps, { timeoutMs: 5000 });
    assert.deepEqual(results.map((r) => [r.id, r.ok, r.paused ?? false]), [['paused', true, true], ['last', true, false]]);
    assert.match(results[0].detail, /方針の整理まで/);
    assert.equal(existsSync(join(dir, 'ran')), false);
    assert.equal(notificationText({ steps: results }), '異常なし');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---- 失敗の切り離し (偽のコマンドを実際に回す) ----

// 意図: 1 段が落ちても・起動できなくても・止まっても・定義が無くても、後ろの段は必ず回る。
test('失敗・起動不能・時間切れ・定義漏れの段があっても、残りの段を回す', async () => {
  const dir = tmpRoot();
  try {
    const steps = {
      first: { label: '最初', argv: sh(`echo 1 >> "${dir}/order"`) },
      fails: { label: '落ちる', argv: sh('exit 7') },
      missing: { label: '起動できない', argv: [join(dir, 'no-such-command')] },
      hangs: { label: '止まる', argv: sh(`(sleep 2; touch "${dir}/leaked") & wait`) },
      last: { label: '最後', argv: sh(`echo 2 >> "${dir}/order"`) },
    };
    const results = await runSteps(['first', 'fails', 'missing', 'undefined-step', 'hangs', 'last'], steps, { timeoutMs: 300 });
    assert.deepEqual(results.map((r) => [r.id, r.ok]), [['first', true], ['fails', false], ['missing', false], ['undefined-step', false], ['hangs', false], ['last', true]]);
    assert.equal(results[1].rc, 7);
    assert.equal(results[2].rc, null);
    assert.match(results[3].detail, /定義が無い/);
    assert.match(results[4].detail, /時間切れ/);
    assert.equal(readFileSync(join(dir, 'order'), 'utf8'), '1\n2\n');
    // 時間切れは子孫ごと止める (ラッパーだけ止めてブラウザを残さない)
    await new Promise((r) => setTimeout(r, 2500));
    assert.equal(existsSync(join(dir, 'leaked')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('回す関数が例外を投げても、その段の失敗として受けて次へ進む', async () => {
  const steps = { a: { label: 'a', argv: ['a'] }, b: { label: 'b', argv: ['b'] } };
  const results = await runSteps(['a', 'b'], steps, { run: async (argv) => { if (argv[0] === 'a') throw new Error('boom'); return { rc: 0, stdout: '' }; } });
  assert.deepEqual(results.map((r) => [r.ok, r.detail]), [[false, 'boom'], [true, null]]);
});

function fakeSteps(dir, overrides = {}) {
  const ok = (name) => ({ label: name, argv: sh(`echo ${name} >> "${dir}/ran"`) });
  return {
    'session-relogin': ok('session-relogin'), 'session-preflight': ok('session-preflight'), 'local-resources': ok('local-resources'),
    'morning-summary': { label: '朝の要約', capture: 'summary', argv: sh(`echo morning-summary >> "${dir}/ran"; echo '{"failedRuns":{"count":0,"items":[]},"alertIssues":{"count":0,"items":[]},"dueCards":{"count":0,"items":[]},"waitingApproval":3,"errors":[]}'`) },
    ...overrides,
  };
}
const ran = (dir) => (existsSync(join(dir, 'ran')) ? readFileSync(join(dir, 'ran'), 'utf8').trim().split('\n') : []);

// 意図: 1 回の実行は、記録 1 行と通知 1 通で終わる。段のスクリプトが出そうとした通知は最後の 1 通に入る。
test('1 回の実行で記録を 1 行・通知を 1 通出し、失敗と段の通知を並べる', async () => {
  const root = tmpRoot();
  const notified = [];
  try {
    seedCovered(root, at(30, 8, 0));
    const steps = fakeSteps(root, {
      'session-preflight': { label: '事前確認', argv: sh(`echo session-preflight >> "${root}/ran"; echo "保存済みセッション note: 切れている" >> "$STATS47_NOTICE_FILE"`) },
      'local-resources': { label: '掃除', argv: sh(`echo local-resources >> "${root}/ran"; exit 1`) },
    });
    const first = await runDailyTask({ root, now: () => at(30, 9, 0), steps, notify: (t) => notified.push(t), out: () => {} });
    assert.equal(first.exitCode, 1);
    assert.deepEqual(ran(root), ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary']);
    assert.equal(notified.length, 1);
    assert.match(notified[0], /^失敗: 掃除 \(rc=1\) \/ 保存済みセッション note: 切れている \/ 承認待ち 3 枚$/);
    const records = readRecords(join(root, RECORD_FILE));
    assert.equal(records.length, 2); // 置いた 1 行 + この回の 1 行
    const record = records[1];
    assert.deepEqual(record.slots.map((s) => s.id), ['morning']);
    assert.equal(record.ok, false);
    assert.deepEqual(record.steps.map((s) => [s.id, s.ok]), [['session-relogin', true], ['session-preflight', true], ['local-resources', false], ['morning-summary', true]]);
    assert.equal(record.summary.waitingApproval, 3);
    assert.equal(record.notification, notified[0]);
    assert.deepEqual(record.notices, ['保存済みセッション note: 切れている']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// 意図: 通知の失敗は誰にも見えない。記録に残し、出せなかったログインの通知は翌朝もう一度出す。
test('最後の 1 通を出せたかを記録し、出せなければログインの通知を次の回に出し直す', async () => {
  const root = tmpRoot();
  try {
    const file = join(root, NOTIFY_FILE);
    mkdirSync(dirname(file), { recursive: true });
    const now = at(30, 9, 0);
    const entry = (when) => ({ key: 'k', at: new Date(when).toISOString(), since: '2026-11-20T00:00:00.000Z' });
    for (const [delivered, expected] of [[false, 'failed'], [true, 'ok']]) {
      rmSync(join(root, RECORD_FILE), { force: true });
      writeFileSync(file, JSON.stringify({ note: entry(now.getTime() + 1000), x: entry(now.getTime() - 86400000) }));
      await runDailyTask({ root, now: () => now, steps: fakeSteps(root), notify: () => delivered, out: () => {} });
      assert.equal(readAuthEvents(root).at(-1).outcome, expected);
      const kept = JSON.parse(readFileSync(file, 'utf8'));
      assert.equal(Date.parse(kept.note.at) === 0, !delivered);
      assert.equal(kept.note.since, '2026-11-20T00:00:00.000Z');
      assert.notEqual(Date.parse(kept.x.at), 0, '前の回に届いた通知は出し直さない');
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// 意図: 何も無い回は 1 行「異常なし」。回す枠が無い起動 (ログイン時の重ねての起動) では記録も通知も増やさない。
test('全段が通れば「異常なし」。回す枠が無ければ記録も通知も出さない', async () => {
  const root = tmpRoot();
  const notified = [];
  try {
    const options = { root, steps: fakeSteps(root), notify: (t) => notified.push(t), out: () => {} };
    seedCovered(root, at(30, 8, 0));

    const morning = await runDailyTask({ ...options, now: () => at(30, 9, 0) });
    assert.equal(morning.exitCode, 0);
    assert.deepEqual(notified, ['異常なし (承認待ち 3 枚)']);
    assert.deepEqual(ran(root), ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary']);

    const again = await runDailyTask({ ...options, now: () => at(30, 9, 5) });
    assert.equal(again.record, null);
    assert.equal(notified.length, 1);
    assert.equal(readRecords(join(root, RECORD_FILE)).length, 2); // 置いた 1 行 + 朝の 1 行のまま
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('--dry-run は段を表示するだけで、実行・記録・通知をしない。手動は指定の枠だけを回す', async () => {
  const root = tmpRoot();
  const notified = [];
  const lines = [];
  try {
    const options = { root, steps: fakeSteps(root), notify: (t) => notified.push(t), out: (l) => lines.push(l), now: () => at(30, 12, 0) };
    const dry = await runDailyTask({ ...options, dryRun: true });
    assert.equal(dry.exitCode, 0);
    assert.deepEqual(ran(root), []);
    assert.equal(existsSync(join(root, RECORD_FILE)), false);
    assert.equal(notified.length, 0);
    assert.match(lines.join('\n'), /session-relogin[\s\S]*morning-summary[\s\S]*dry-run: 実行・記録・通知をしない/);

    const manual = await runDailyTask({ ...options, slotId: 'morning' });
    assert.deepEqual(ran(root), ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary']);
    assert.equal(manual.record.mode, 'manual');
    assert.equal(notified.length, 1);
    await assert.rejects(runDailyTask({ ...options, slotId: 'noon' }), /unknown_slot/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// ---- 通知の文 ----

test('通知は失敗・要約の要確認・段の通知を並べ、何も無ければ 1 行の「異常なし」', () => {
  const okStep = { id: 'a', label: 'A', ok: true, rc: 0, detail: null };
  assert.equal(notificationText({ steps: [okStep] }), '異常なし');
  const summary = { failedRuns: { count: 2, items: [] }, alertIssues: { count: 0, items: [] }, dueCards: { count: 5, items: [] }, waitingApproval: 12, errors: [] };
  assert.equal(notificationText({ steps: [okStep], summary }), 'CI の失敗 2 件 (24 時間) / 期日が来たカード 5 枚 / 承認待ち 12 枚');
  const failed = { id: 'b', label: 'B', ok: false, rc: null, detail: '時間切れ (上限 60 分)' };
  assert.equal(notificationText({ steps: [okStep, failed], notices: ['X で確認できない投稿があります'] }), '失敗: B (時間切れ (上限 60 分)) / X で確認できない投稿があります');
  // 承認待ちの枚数だけでは異常にしない
  assert.equal(notificationText({ steps: [okStep], summary: { ...summary, failedRuns: { count: 0, items: [] }, dueCards: { count: 0, items: [] } } }), '異常なし (承認待ち 12 枚)');
  assert.deepEqual(summaryAttention({ failedRuns: null, alertIssues: null, dueCards: null, waitingApproval: null, errors: ['gh run list: no auth'] }), ['要約を読めなかった (gh run list: no auth)']);
});

test('同じワークフローの失敗の繰り返しは 1 行にまとめ、通知に内訳を出す (29 件が 1 つの原因だった 2026-12-08 の再発防止)', () => {
  const run = (workflow, hour) => ({ workflow, branch: 'develop', event: 'push', createdAt: `2026-12-07T${String(hour).padStart(2, '0')}:00:00Z`, url: `${workflow}-${hour}` });
  const failed = [run('Gate', 14), run('Gate', 23), run('Other', 15), run('Gate', 16), run('Third', 1), run('Fourth', 2)];
  const workflows = groupByWorkflow(failed);
  assert.deepEqual(workflows.map((w) => [w.workflow, w.count, w.latestUrl]), [['Gate', 3, 'Gate-23'], ['Fourth', 1, 'Fourth-2'], ['Other', 1, 'Other-15'], ['Third', 1, 'Third-1']]);
  const summary = { failedRuns: { count: 6, items: failed, workflows }, alertIssues: { count: 0, items: [] }, dueCards: { count: 0, items: [] }, waitingApproval: 0, errors: [] };
  assert.deepEqual(summaryAttention(summary), ['CI の失敗 6 件 (24 時間・Gate ×3、Fourth ×1、Other ×1、ほか 1 種)']);
  const text = formatSummary(summary);
  assert.match(text, /失敗した GitHub Actions: 6 件\n  - Gate ×3 \(最新 Gate-23\)/);
  assert.doesNotMatch(text, /ほか \d+ 件/);
});

// ---- 朝の要約 (読むだけ) ----

const BACKLOG = `## 🔴 高

### [A-PAST-01] 期日を過ぎたカード
タグ: [収益化] [期日:2026-11-20] [待ち:承認]

### [A-TODAY-01] 今日が期日のカード
タグ: [収益化] [期日:2026-11-30]

### [A-FUTURE-01] 先のカード
タグ: [収益化] [期日:2026-12-15] [待ち:承認] [待ち:判断]

### [A-NODATE-01] 期日なし
タグ: [収益化] [待ち:ログイン]
`;
const ANNUAL = `## 2026-11

### [B-ANNUAL-01] 年間計画のカード
タグ: [収益化] [期日:2026-11-01] [待ち:時期]
`;

test('期日が今日以前のカードと、承認待ちの枚数を backlog と年間計画から数える', () => {
  const todo = todoSummary({ backlogText: BACKLOG, annualText: ANNUAL, today: '2026-11-30' });
  assert.deepEqual(todo.dueCards.map((c) => [c.id, c.due, c.source]), [['B-ANNUAL-01', '2026-11-01', 'annual'], ['A-PAST-01', '2026-11-20', 'backlog'], ['A-TODAY-01', '2026-11-30', 'backlog']]);
  assert.equal(todo.waitingApproval, 2);
  assert.equal(localDate(at(30, 0, 5)), '2026-11-30');
});

test('失敗した run は直近 24 時間だけ、Issue は機械のアラートだけを数える', () => {
  const now = new Date('2026-11-30T00:00:00Z');
  const runs = [
    { workflowName: 'A', headBranch: 'develop', event: 'push', createdAt: '2026-11-29T12:00:00Z', url: 'u1' },
    { workflowName: 'B', headBranch: 'main', event: 'schedule', createdAt: '2026-11-28T23:59:59Z', url: 'u2' },
  ];
  assert.deepEqual(failedRunsLast24h(runs, now).map((r) => r.workflow), ['A']);
  const issues = [
    { number: 1, title: 'alert', labels: [{ name: 'auto-generated' }, { name: 'psi-alert' }], url: 'i1' },
    { number: 2, title: 'feature', labels: [{ name: 'enhancement' }], url: 'i2' },
    { number: 3, title: 'bare alert', labels: [{ name: 'ogp-alert' }], url: 'i3' },
  ];
  assert.deepEqual(alertIssues(issues).map((i) => [i.number, i.labels]), [[1, ['psi-alert']], [3, ['ogp-alert']]]);
});

// 意図: 朝の要約は外へ書かない。gh は list の 2 つだけで、片方が読めなくても残りを出す。
test('朝の要約は gh の list 2 つだけを呼び、1 つが読めなくても残りを出す', () => {
  const root = tmpRoot();
  const calls = [];
  try {
    const exec = (command, args) => {
      calls.push([command, ...args.slice(0, 2)]);
      if (args[0] === 'run') throw Object.assign(new Error('failed'), { stderr: 'gh: not logged in\nmore' });
      return JSON.stringify([{ number: 9, title: 't', labels: [{ name: 'x-alert' }], url: 'u' }]);
    };
    const summary = morningSummary({ root, now: at(30, 9, 0), exec });
    assert.deepEqual(calls, [['gh', 'run', 'list'], ['gh', 'issue', 'list']]);
    assert.equal(summary.failedRuns, null);
    assert.equal(summary.alertIssues.count, 1);
    assert.deepEqual(summary.dueCards, { count: 0, items: [] });
    assert.deepEqual(summary.errors, ['gh run list: gh: not logged in']);
    for (const args of Object.values(ghQueries(at(30, 9, 0)))) assert.match(args.slice(0, 2).join(' '), /^(run|issue) list$/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// 意図: 2026-11-30 の承認の範囲。新しく足した朝の段は公開・投稿・外部への書き込み・AI の呼び出しをしない (ログインは入り直しの段だけ)。
test('日次タスクの本体と朝の要約は、外へ書く操作・ブラウザ・AI を持たない', () => {
  const code = (file) => readFileSync(join(REPO, 'packages/ops/src/daily-task', file), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
  for (const file of ['daily-task.mjs', 'morning-summary.mjs', 'record.mjs']) {
    assert.doesNotMatch(code(file), /playwright|launchPersistentContext|anthropic|claude|codex|readCredential|launchctl/i, file);
    assert.doesNotMatch(code(file), /fetch\(|node:https?/, file);
  }
  // gh を呼ぶのは朝の要約だけで、書く側の語を引数に持たない
  assert.doesNotMatch(code('daily-task.mjs'), /['"](gh|git)['"]/);
  assert.doesNotMatch(code('morning-summary.mjs'), /['"](create|edit|close|comment|reopen|delete|rerun|dispatch|push|commit|api|workflow)['"]|--method|-X /);
});

// 意図: 通知は 1 回の実行で 1 通。段のスクリプトは日次タスクの中では通知を出さず、ファイルへ溜める。
test('段のスクリプトは osascript を直接呼ばず、notify_mac は日次タスクの中ではファイルへ溜める', () => {
  for (const name of ['ai-content-daily.sh', 'session-preflight.sh', 'daily-task.sh']) {
    assert.doesNotMatch(readFileSync(join(SCHEDULED, name), 'utf8'), /osascript/, name);
  }
  const home = tmpRoot();
  try {
    const noticeFile = join(home, 'notices.txt');
    execFileSync('bash', ['-c', `source "${join(SCHEDULED, '_common.sh')}"; notify_mac "一行目"; notify_mac "二行目 (括弧) ~/path"`],
      { env: { PATH: process.env.PATH, HOME: home, STATS47_NOTICE_FILE: noticeFile }, stdio: 'pipe' });
    assert.equal(readFileSync(noticeFile, 'utf8'), '一行目\n二行目 (括弧) ~/path\n');
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('Xは限定期間の朝に計測だけを1回追加し、終了後に外す', () => {
  for(const [date,on] of [['2026-12-19',false],['2026-12-21',true],['2027-01-01',true],['2027-01-13',true],['2027-01-14',false]]) {
    const steps=SLOTS[0].steps(new Date(date+'T09:00:00+09:00'));
    assert.equal(steps.filter(id=>id==='x-pilot').length,on?1:0);
  }
  assert.match(buildSteps(REPO)['x-pilot'].argv.join(' '),/measure-x-pilot\.mjs --daily$/);
});

test('Instagramの限定期間の朝は計測だけを1度起動。Xの計測と並行し投稿は起動しない',()=>{
  for(const [date,on] of [['2026-12-20',false],['2026-12-21',true],['2027-01-13',true],['2027-01-14',false]]) {
    const steps=SLOTS[0].steps(new Date(date+'T09:00:00+09:00'));
    assert.equal(steps.filter(id=>id==='ig-pilot').length,on?1:0);
    if (on) assert.equal(steps.filter(id=>id==='x-pilot').length,1);
  }
  assert.match(buildSteps(REPO)['ig-pilot'].argv.join(' '),/measure-ig-pilot\.mjs --daily$/);
});

// 意図: 2026-12-28 のオーナー決定で、反応の確認後に同じ2つの型を量産する段を止めた。計測は続ける。
test('SNSの次週案を自動で制作する段は、対象だった期間の朝にも起動しない', () => {
  for (const date of ['2027-01-03', '2027-01-08', '2027-01-13']) {
    const steps = SLOTS[0].steps(new Date(date + 'T09:00:00+09:00'));
    assert.ok(!steps.includes('sns-next-week'));
    assert.ok(steps.includes('x-pilot') && steps.includes('ig-pilot'));
  }
  assert.ok(!Object.values(buildSteps(REPO)).some((s) => s.argv.join(' ').includes('prepare-next-week')));
});
