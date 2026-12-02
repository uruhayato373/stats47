import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  SLOTS, buildSteps, coveredBySlot, lastOccurrence, notificationText, planRun, planSlot, readRecords, runDailyTask, runSteps,
} from '../daily-task.mjs';
import { RECORD_FILE } from '../record.mjs';
import { alertIssues, failedRunsLast24h, ghQueries, localDate, morningSummary, summaryAttention, todoSummary } from '../morning-summary.mjs';

/**
 * 日次タスク (launchd の 1 本) の枠の選び方と、段の失敗の切り離し。
 * ここのテストは偽のコマンド (sh -c) だけを回す。ログイン・投稿・ブラウザ・launchctl・osascript・gh は呼ばない。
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

// 意図: launchd はどの時刻で起こしたかを渡さない。時刻と記録だけから、その時刻の枠 1 つを選ぶ。
test('時刻どおりに起こされたら、その時刻の枠だけを回す', () => {
  assert.deepEqual(ids(planRun(at(30, 9, 0), coveredUntil(at(30, 8, 0)))), ['morning']);
  assert.deepEqual(ids(planRun(at(30, 9, 30), coveredUntil(at(30, 9, 10)))), ['threads-am']);
  assert.deepEqual(ids(planRun(at(30, 21, 30), coveredUntil(at(30, 12, 0)))), ['threads-pm']);
  assert.deepEqual(ids(planRun(at(30, 23, 40), coveredUntil(at(30, 22, 0)))), ['night']);
  assert.deepEqual(planRun(at(30, 23, 40), coveredUntil(at(30, 22, 0))).steps, ['x-verify-posted']);
});

// 意図: 朝の枠は 入り直し → 事前確認 (入り直した後の状態を通知に出す) → 掃除 → 要約 の順。予約画像の確認は日曜だけ。
test('朝の枠の段と順番。予約画像の週次確認は日曜だけ足す', () => {
  const monday = planRun(at(30, 9, 0), coveredUntil(at(30, 8, 0)));
  assert.deepEqual(monday.steps, ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary']);
  const sunday = planRun(at(29, 9, 0), coveredUntil(at(29, 8, 0)));
  assert.deepEqual(sunday.steps, ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary', 'sns-image-review']);
});

// 意図: 同じログインで何度起こされても (RunAtLoad・手動の kickstart)、回した枠は次の時刻まで回さない。
test('回した枠は、次の時刻が来るまで選ばない', () => {
  assert.deepEqual(ids(planRun(at(30, 9, 10), coveredUntil(at(30, 9, 5)))), []);
  assert.deepEqual(ids(planRun(at(30, 20, 0), coveredUntil(at(30, 9, 45)))), []);
});

// 意図: 眠っていて逃した枠は起きたときに 1 回だけ回す。Threads の朝と夜が重なっても補充は 1 回。
test('逃した枠はまとめて回し、重なる段は 1 回にする', () => {
  const plan = planRun(at(30, 22, 0), coveredUntil(at(30, 8, 0)));
  assert.deepEqual(ids(plan), ['morning', 'threads-am', 'threads-pm']);
  assert.deepEqual(plan.steps, ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary', 'threads-topup']);
  // 記録が 1 行も無い初回は全部の枠が対象
  assert.deepEqual(ids(planRun(at(30, 22, 0), {})), SLOTS.map((s) => s.id));
});

// 意図: 日曜の朝を逃して月曜に回すときも、日曜の分の予約画像の確認を落とさない (曜日は枠の日付で決める)。
test('逃した日曜の朝を月曜に回すと、予約画像の確認も回る', () => {
  const plan = planRun(at(30, 8, 0), coveredUntil(at(29, 8, 0)));
  assert.ok(ids(plan).includes('morning'));
  assert.ok(plan.steps.includes('sns-image-review'));
  assert.equal(new Date(plan.slots.find((s) => s.id === 'morning').occurrence).getTime(), at(29, 9, 0).getTime());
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
  assert.deepEqual(planSlot('night', at(30, 10, 0)).steps, ['x-verify-posted']);
  assert.deepEqual(ids(planSlot('21:30', at(30, 10, 0))), ['threads-pm']);
  assert.deepEqual(planSlot('morning', at(29, 10, 0)).steps.at(-1), 'sns-image-review');
  assert.equal(planSlot('noon', at(30, 10, 0)), null);
});

// 意図: 時刻は plist とコードの 2 か所にある。片方だけ直すと、起こされても枠が選ばれない・枠があるのに起こされない。
test('launchd の定義は 1 本で、時刻は SLOTS と一致し、旧 5 本の定義は無い', () => {
  // XML コメントを外す (コメント内の語を下の検査に含めない)
  const [head, ...rest] = readFileSync(join(SCHEDULED, 'com.stats47.daily-task.plist'), 'utf8').split('<!--');
  const xml = head + rest.map((part) => part.slice(part.indexOf('-->') + 3)).join('');
  const cal = xml.match(/<key>StartCalendarInterval<\/key>\s*<array>([\s\S]*?)<\/array>/)[1];
  const times = [...cal.matchAll(/<dict>([\s\S]*?)<\/dict>/g)].map((m) => [Number(m[1].match(/<key>Hour<\/key>\s*<integer>(\d+)/)[1]), Number(m[1].match(/<key>Minute<\/key>\s*<integer>(\d+)/)[1])]);
  assert.deepEqual(times, SLOTS.map((s) => [s.hour, s.minute]));
  assert.match(xml, /<string>[^<]*\/scripts\/scheduled\/daily-task\.sh<\/string>/);
  assert.match(xml, /<key>RunAtLoad<\/key>\s*<true\/>/);
  assert.doesNotMatch(xml, /Weekday/);
  const plists = readdirSync(SCHEDULED).filter((f) => f.endsWith('.plist')).sort();
  assert.deepEqual(plists, ['com.stats47.daily-task.plist', 'com.stats47.kdp-resume-daily.plist']);
  // 旧 5 本は install が外す (Mac に残ると同じ処理が二重に動く)
  const entry = readFileSync(join(SCHEDULED, 'daily-task.sh'), 'utf8');
  const legacy = entry.match(/^LEGACY=\(([^)]*)\)/m)[1].split(/\s+/).sort();
  assert.deepEqual(legacy, ['local-resources', 'session-preflight', 'sns-image-review', 'threads-topup', 'x-verify-posted']);
  assert.match(entry, /launchctl bootout/);
});

// 意図: 中身は既存のスクリプトを呼ぶだけ。呼び先が消えたら、その段だけ毎日落ち続ける。
test('段は実在するスクリプトを呼び、枠が使う段はすべて定義されている', () => {
  const steps = buildSteps(REPO);
  for (const slot of SLOTS) for (const id of slot.steps(at(29, 9, 0))) assert.ok(steps[id], `${slot.id}: ${id}`);
  for (const [id, step] of Object.entries(steps)) {
    const file = step.argv.find((a) => /\.(sh|mjs)$/.test(a));
    assert.ok(file && existsSync(file), `${id}: ${file}`);
  }
  assert.match(steps['session-preflight'].argv.join(' '), /session-preflight\.sh$/);
  assert.match(steps['local-resources'].argv.join(' '), /local-resources\.sh run$/);
  assert.match(steps['threads-topup'].argv.join(' '), /threads-topup\.sh$/);
  assert.match(steps['sns-image-review'].argv.join(' '), /sns-image-review\.sh$/);
  assert.match(steps['x-verify-posted'].argv.join(' '), /x-verify-posted\.sh$/);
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
    'sns-image-review': ok('sns-image-review'), 'threads-topup': ok('threads-topup'), 'x-verify-posted': ok('x-verify-posted'),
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

    const threads = await runDailyTask({ ...options, now: () => at(30, 9, 30) });
    assert.deepEqual(threads.record.steps.map((s) => s.id), ['threads-topup']);
    assert.equal(notified[1], '異常なし');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// 意図: 朝の枠が長引いて 09:30 を過ぎたら、その回のうちに Threads の補充まで回す (次に起こされる 21:30 まで待たせない)。
test('回している間に次の枠の時刻を過ぎたら、同じ回で続けて回す', async () => {
  const root = tmpRoot();
  const notified = [];
  try {
    seedCovered(root, at(30, 8, 0));
    // 朝の要約が終わった時点で 09:40 になっている時計
    const now = () => (ran(root).includes('morning-summary') ? at(30, 9, 40) : at(30, 9, 0));
    const result = await runDailyTask({ root, steps: fakeSteps(root), now, notify: (t) => notified.push(t), out: () => {} });
    assert.deepEqual(result.record.slots.map((s) => s.id), ['morning', 'threads-am']);
    assert.deepEqual(ran(root), ['session-relogin', 'session-preflight', 'local-resources', 'morning-summary', 'threads-topup']);
    assert.equal(notified.length, 1);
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
    assert.match(lines.join('\n'), /session-relogin[\s\S]*threads-topup[\s\S]*dry-run: 実行・記録・通知をしない/);

    const manual = await runDailyTask({ ...options, slotId: 'night' });
    assert.deepEqual(ran(root), ['x-verify-posted']);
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
  for (const name of ['threads-topup.sh', 'sns-image-review.sh', 'x-verify-posted.sh', 'session-preflight.sh', 'daily-task.sh']) {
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
