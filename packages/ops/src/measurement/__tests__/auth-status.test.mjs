// 認証の状態のまとめ・成績・通知・復旧の入口のテスト。実サービス・実プロファイル・実際の送信を使わない。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { authMetrics, formatAuthComparison, formatAuthMetrics } from '../auth-metrics.mjs';
import { buildAuthStatus, formatAuthStatus, newestRecordDate, overlayState, readAuthServices } from '../auth-status.mjs';
import { macNotice, planAuthNotices, slackNotifications, withdrawNotices } from '../auth-notify.mjs';
import { checkSources, loginCommand, recover, recoverPlan, WEEKLY_SOURCES } from '../auth-cli.mjs';
import { readAuthEvents, recordAuthEvent } from '../auth-events.mjs';
import { recordSourceResult, recordStage } from '../collect-run.mjs';
import { failMarkPath } from '../fail-mark.mjs';
import { AUTH_STATES } from '../session-states.mjs';
import { SOURCES } from '../sources.mjs';

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const NOW = Date.parse('2026-12-17T10:00:00Z');
const DAY = 86400000;
const snap = (at, sources) => ({ generatedAt: at, sources: Object.entries(sources).map(([source, value]) => ({ source, observedAt: at, status: value === 'pass' ? 'pass' : 'failed', code: value === 'pass' ? null : value })) });
const HISTORY = [
  snap('2026-12-02T08:00:00.000Z', { gsc: 'pass', a8: 'pass', kdp: 'pass', note: 'pass', rakuten: 'pass' }),
  snap('2026-12-11T22:36:00.000Z', { gsc: 'auth_required', a8: 'auth_required', kdp: 'pass', note: 'pass', rakuten: 'pass' }),
];
const session = (source, state = 'valid', extra = {}) => ({ source, state, reason: 'fixture', expiresAt: null, lastSuccessAt: null, ...extra });
const PREFLIGHT = { sources: [session('gsc', 'valid', { expiresAt: '2028-01-01T00:00:00.000Z' }), session('a8', 'autologin_failed', { failedAt: '2026-12-11T22:35:02.968Z', cause: 'auth_failed', scope: 'login' }),
  session('kdp'), session('kdp-reports', 'unknown'), session('note'), session('rakuten', 'unknown'), session('x')] };
// 記録の新しさは実データの日付で変わるので、その判定は専用のテストだけで見る
const services = readAuthServices(REPO).map((s) => ({ ...s, evidence: null }));
const build = (over = {}) => buildAuthStatus({ root: REPO, now: NOW, services, history: HISTORY, preflight: PREFLIGHT, events: [], cards: [], pending: null, ...over });
const row = (status, id) => status.services.find((r) => r.id === id);
/** 取得の台本が残す記録を作る */
const collected = (root, runId, items, over = {}) => {
  for (const item of items) recordSourceResult(root, { evidence: { sha256: 'x' }, ...item }, runId);
  for (const [stage, outcome] of Object.entries({ summarize: 'ok', ledger: 'ok', commit: 'ok', push: 'ok', ...over })) if (outcome) recordStage({ root, clone: root, runId, stage, outcome });
};
const withNote = (at, status, revenueStatus) => ({ generatedAt: at, sources: [{ source: 'note', observedAt: at, status: status === 'pass' ? 'pass' : 'failed', code: status === 'pass' ? null : status, quality: { revenueStatus } }] });
const withRoot = async (fn) => {
  const root = mkdtempSync(join(tmpdir(), 'stats47-auth-'));
  mkdirSync(join(root, '.local/authenticated-measurement'), { recursive: true });
  try { return await fn(root); } finally { rmSync(root, { recursive: true, force: true }); }
};

// 意図: 2026-12-12 は cookie が 2028 年まで有効と出ていたのに、取得は拒否された。画面が「有効」のままだと誰も気づけない。
test('cookie が期限内でも、実際の取得で拒否されていれば有効としない', () => {
  const status = build();
  const gsc = row(status, 'gsc-ui');
  assert.deepEqual([gsc.state, gsc.who, gsc.consecutiveFailures], ['rejected', 'owner', 1]);
  assert.equal(gsc.lastSuccessAt, '2026-12-02T08:00:00.000Z');
  assert.ok(status.lists.mismatches.some((m) => m.service === 'gsc-ui'));
  assert.deepEqual(status.lists.owner, ['gsc-ui', 'a8']);
  assert.deepEqual(status.lists.beforeWeekly, ['gsc-ui', 'a8']);
  assert.ok(status.lists.stoppedJobs.some((j) => j.service === 'a8'));
});

test('実際に開けた結果が後から来れば、その結果に替わる。失敗の印は実際の結果より優先して残す', () => {
  const verified = { source: 'gsc', kind: 'verify', outcome: 'ok', at: '2026-12-17T01:00:00.000Z' };
  assert.equal(row(build({ events: [verified] }), 'gsc-ui').state, 'valid');
  assert.equal(row(build(), 'rakuten').state, 'valid', '期限が読めなくても、取得できていれば入れている');
  assert.equal(overlayState(session('a8', 'autologin_failed'), { at: verified.at, via: '確認', outcome: 'ok' }).state, 'autologin_failed');
  assert.equal(overlayState(session('kdp'), { at: verified.at, via: '取得', outcome: 'network_error' }).state, 'network_error');
  // 認証と関係の無い失敗は、入れた証拠にも切れた証拠にもしない
  const other = build({ history: [...HISTORY, snap('2026-12-16T00:00:00.000Z', { kdp: 'report_incomplete' })] });
  assert.equal(row(other, 'kdp').state, 'valid');
});

test('確認では入れたのに取得で拒否されたら、食い違いとして出し、外れた回数に数える', () => {
  const events = [{ source: 'gsc', kind: 'verify', outcome: 'ok', at: '2026-12-11T00:10:00.000Z' }];
  const status = build({ events });
  assert.ok(status.lists.mismatches.some((m) => /事前の確認では入れた/.test(m.text)));
  assert.equal(status.metrics.preflightMisjudged, 1);
});

test('撤退・記録の無いサービスを、有効とも対応待ちとも出さない', () => {
  const status = build();
  assert.equal(row(status, 'moshimo').who, 'none');
  assert.equal(row(status, 'github').state, 'unknown');
  assert.equal(row(status, 'threads').who, 'none');
  assert.equal(newestRecordDate(['2026-W49', '2026-W48']), Date.UTC(2026, 11, 5));
  assert.equal(newestRecordDate(['2026-12-15.json', 'README.md']), Date.UTC(2026, 11, 15));
  assert.equal(newestRecordDate([]), null);
});

// 意図: CI の認証切れは continue-on-error などで見えず、記録が止まったことでしか分からない。
test('API のサービスは、記録が目安より古ければ対応待ちに出す', () => withRoot((root) => {
  const service = { ...services.find((s) => s.id === 'instagram'), evidence: { dir: 'records', maxAgeDays: 10 } };
  const at = (name) => { rmSync(join(root, 'records'), { recursive: true, force: true }); mkdirSync(join(root, 'records', name), { recursive: true }); return buildAuthStatus({ root, now: NOW, services: [service], history: [], preflight: { sources: [] }, events: [], cards: [] }).services[0]; };
  const old = at('2026-11-27');
  assert.deepEqual([old.state, old.who, old.causeLabel], ['unknown', 'owner', '記録が止まっている']);
  assert.deepEqual([at('2026-12-11').state, at('2026-12-11').who], ['valid', 'none']);
  // 日ごとのファイルを git に置かないサービスは、履歴の CSV の先頭の日付で見る
  writeFileSync(join(root, 'history.csv'), 'date,requests\n2026-12-14,1\n2026-12-15,2\n');
  const csv = buildAuthStatus({ root, now: NOW, services: [{ ...service, evidence: { file: 'history.csv', maxAgeDays: 10 } }], history: [], preflight: { sources: [] }, events: [], cards: [] }).services[0];
  assert.deepEqual([csv.state, csv.lastSuccessAt], ['valid', '2026-12-15T00:00:00.000Z']);
}));

test('台帳: 取得元とログインの ID がそろい、秘密の値の項目が無い。土曜に要るものは確認の対象と一致する', () => {
  assert.deepEqual(services.filter((s) => s.measurement && s.status === 'active').map((s) => s.measurement).sort(), Object.keys(SOURCES).filter((s) => WEEKLY_SOURCES.includes(s)).sort());
  assert.deepEqual(services.filter((s) => s.weekly).map((s) => s.measurement).sort(), [...WEEKLY_SOURCES].sort());
  assert.deepEqual(services.flatMap((s) => Object.keys(s)).filter((k) => /password|token|cookie|loginId|^user$/i.test(k)), []);
  for (const state of Object.values(AUTH_STATES)) assert.ok(state.label && ['none', 'auto', 'wait', 'owner'].includes(state.who));
});

test('成績: 同じ試行を 2 回数えず、欠測は週 1 回の間隔を超えた分だけ、記録の無いものは null にする', () => {
  const m = authMetrics({ snapshots: [...HISTORY, HISTORY[1], snap('2026-12-16T00:00:00.000Z', { gsc: 'pass' })], events: [], now: NOW });
  assert.deepEqual([m.sources.gsc.attempts, m.sources.gsc.passes, m.sources.gsc.authFailures, m.sources.gsc.consecutiveFailures], [3, 2, 1, 0]);
  assert.equal(m.sources.gsc.missingDays, 6, '12-02 から 12-16 の 13 日から 7 日を引く');
  assert.equal(Math.round(m.sources.gsc.recoveryDays), 4);
  assert.equal(m.autoRecovery, null);
  assert.equal(m.manualLogins, null);
  assert.match(formatAuthMetrics(m), /自動の入り直し \(成功 \/ 試行\): 記録なし/);
  assert.equal(authMetrics({ snapshots: [snap('2026-12-11T00:00:00.000Z', { x: 'auth_required' })], now: NOW }).sources.x.missingDays, null, '一度も成功していなければ 0 日にしない');
  const events = [{ source: 'a8', kind: 'login', by: 'credential-store', outcome: 'ok', at: '2026-12-16T00:00:00.000Z' }, { source: 'a8', kind: 'login', by: 'auto', outcome: 'auth_failed', at: '2026-12-15T00:00:00.000Z' },
    { source: 'a8', kind: 'login', by: 'human', outcome: 'ok', at: '2026-12-16T01:00:00.000Z' }];
  const withEvents = authMetrics({ snapshots: HISTORY, events, now: NOW });
  assert.deepEqual([withEvents.autoRecovery, withEvents.manualLogins], [{ tried: 2, ok: 1 }, 1]);
});

// 意図: 2026-12-13 から同じ通知が毎朝出続け、新しい問題が埋もれた。
test('通知: 同じ内容は毎朝出さず、日を空けて出し直し、変われば・直れば知らせる', () => {
  const thu = NOW; // 2026-12-17 は木曜
  const first = planAuthNotices(build(), {}, thu);
  assert.deepEqual(first.items.map((r) => r.id), ['gsc-ui', 'a8']);
  assert.equal(planAuthNotices(build(), first.next, thu + 3600000).items.length, 0);
  assert.equal(planAuthNotices(build(), first.next, thu + DAY).items.length, 2, '金曜は土曜の取得の前なので出す');
  const friday = planAuthNotices(build(), first.next, thu + DAY);
  assert.equal(planAuthNotices(build(), friday.next, thu + 2 * DAY).items.length, 0);
  assert.equal(planAuthNotices(build(), friday.next, thu + 4 * DAY).items.length, 2, '3 日たてば出し直す');
  assert.equal(planAuthNotices(build(), friday.next, thu + 4 * DAY).items[0].unresolvedDays, 4);
  const changed = build({ preflight: { sources: PREFLIGHT.sources.map((s) => (s.source === 'a8' ? { ...s, cause: 'captcha' } : s)) } });
  assert.deepEqual(planAuthNotices(changed, first.next, thu + 3600000).items.map((r) => r.id), ['a8']);
  const fixed = build({ events: [{ source: 'gsc', kind: 'verify', outcome: 'ok', at: '2026-12-17T01:00:00.000Z' }] });
  const recovered = planAuthNotices(fixed, first.next, thu + 3600000);
  assert.deepEqual(recovered.recovered.map((r) => r.id), ['gsc-ui']);
  assert.match(macNotice(recovered), /直った: Google Search Console/);
  assert.equal(planAuthNotices(fixed, recovered.next, thu + 7200000).recovered.length, 0);
  // 一時的な通信の失敗に変わっただけでは「直った」と言わない
  const flaky = build({ history: [...HISTORY, snap('2026-12-17T00:00:00.000Z', { gsc: 'network_error' })] });
  const held = planAuthNotices(flaky, first.next, thu + 3600000);
  assert.deepEqual([held.recovered.length, Boolean(held.next['gsc-ui'])], [0, true]);
});

test('Slack の案: 要る項目を含み、送った内容は同じ週に繰り返さず、直ったら 1 回だけ出す', () => {
  const [notice] = slackNotifications(build(), [], NOW);
  assert.equal(notice.kind, 'auth');
  for (const text of ['A8.net', '止まる業務', 'npm run auth:recover -- a8', '約 5 分', '/ops/auth']) assert.ok(notice.text.includes(text), text);
  assert.deepEqual(slackNotifications(build(), notice.keys, NOW), []);
  const fixed = build({ events: [{ source: 'gsc', kind: 'verify', outcome: 'ok', at: '2026-12-17T01:00:00.000Z' }] });
  const [done] = slackNotifications(fixed, notice.keys, NOW);
  assert.match(done.text, /直ったサービス\*: Google Search Console/);
  assert.deepEqual(slackNotifications(fixed, [...notice.keys, ...done.keys], NOW), []);
});

test('復旧の計画: 直す必要のあるものだけを選び、成功している計測は取り直さない', () => {
  const plan = recoverPlan(build(), { required: true });
  assert.deepEqual(plan.map((p) => [p.source, p.login, p.collect]), [['gsc', true, true], ['a8', true, true]]);
  assert.deepEqual(recoverPlan(build(), { sources: ['kdp'] }).map((p) => [p.login, p.collect]), [[false, false]]);
  const healthy = build({ preflight: { sources: PREFLIGHT.sources.map((s) => ({ ...s, state: 'valid' })) }, history: HISTORY.slice(0, 1) });
  assert.deepEqual(recoverPlan(healthy, { required: true }), []);
  assert.deepEqual(loginCommand('gsc').args.slice(-2), ['--if-expired', '--wait']);
});

test('復旧: 入れたものの失敗した計測だけを 1 回で取り直し、投稿などの書き込みは起動しない', () => withRoot((root) => {
  const calls = [];
  const run = (command, args, env) => {
    calls.push(args.join(' '));
    if (args[0].includes('measurement-collect-local')) collected(root, env.STATS47_RUN_ID, args.slice(1).map((source) => ({ source, status: 'pass', code: null })));
    return args.includes('a8') && args.includes('--wait-human') ? 1 : 0;
  };
  const plan = recoverPlan(build(), { required: true });
  const result = recover({ root, plan, run, log: () => {} });
  assert.equal(result.ok, false, 'A8 は入れなかった');
  assert.deepEqual(calls.filter((c) => c.includes('measurement-collect-local')), ['scripts/scheduled/measurement-collect-local.sh gsc'], '入れた GSC だけを取り直す');
  assert.doesNotMatch(calls.join('\n'), /publish|post-|kdp-publish|affiliate|notify-slack/);
  assert.ok(!existsSync(join(root, '.local/locks/auth-recover.lock')), '終わったら鍵を外す');
  // もう入れている・取れているものには何もしない
  calls.length = 0;
  assert.equal(recover({ root, plan: recoverPlan(build(), { sources: ['kdp'] }), run, log: () => {} }).ok, true);
  assert.deepEqual(calls, []);
}));

// 意図: 2026-12-17、Google の取り直しは成功したのに、対象でない A8 が失敗のままというだけで「取り直しに失敗」と出た。
test('取り直しの成否は、今回の対象の結果だけで決める', () => withRoot((root) => {
  const plan = [{ source: 'gsc', label: 'Google', state: 'valid', login: false, collect: true, writes: false }];
  let n = 0;
  const runWith = (code, over = {}) => recover({ root, plan, log: () => {}, newRunId: () => String(++n), run: (_, args, env) => {
    if (!args.join(' ').includes('measurement-collect-local')) return 0;
    collected(root, env.STATS47_RUN_ID, [{ source: 'gsc', status: code ? 'failed' : 'pass', code }, { source: 'a8', status: 'failed', code: 'auth_required' }], over);
    return 1;
  } });
  assert.equal(runWith('auth_required').ok, false);
  assert.equal(runWith(null).ok, true);
  // 取得はできても、保存か反映が落ちれば復旧の完了にしない
  for (const over of [{ push: 'failed' }, { commit: 'failed', push: null }, { summarize: 'failed', ledger: null, commit: null, push: null }]) {
    const result = runWith(null, over);
    assert.deepEqual([result.ok, result.outcome.collected], [false, true]);
  }
  // 記録を残さずに落ちた回が、前の回の成功を借りない
  assert.equal(recover({ root, plan, log: () => {}, newRunId: () => '99', run: () => 0 }).ok, false);
}));

test('反映だけが残っている回は、ログインも取得もせずに続きから進め、進められなければ新しい取得を始めない', () => withRoot((root) => {
  const calls = [];
  const go = (code, plan = recoverPlan(build(), { required: true })) => { calls.length = 0; return recover({ root, plan, resume: true, log: () => {}, run: (_, args) => { calls.push(args.join(' ')); return args.includes('--resume') ? code : 0; } }); };
  assert.equal(go(1).ok, false);
  assert.deepEqual(calls, ['scripts/scheduled/measurement-collect-local.sh --resume']);
  assert.equal(go(0, []).ok, true);
  assert.deepEqual(calls.filter((c) => /wait|collect-local/.test(c)), ['scripts/scheduled/measurement-collect-local.sh --resume']);
}));

test('復旧を 2 つ同時に動かさない。落ちた実行の鍵は引き継ぐ', () => withRoot((root) => {
  const lock = join(root, '.local/locks/auth-recover.lock');
  mkdirSync(lock, { recursive: true });
  writeFileSync(join(lock, 'pid'), String(process.pid));
  assert.equal(recover({ root, plan: [], run: () => 0, log: () => {} }).locked, true);
  writeFileSync(join(lock, 'pid'), '999999');
  assert.equal(recover({ root, plan: [], run: () => 0, log: () => {} }).locked, false);
}));

test('事前の確認: 1 つが失敗・例外でもほかを続け、verify は入り直さない', () => withRoot(async (root) => {
  const asked = [];
  const login = async (source, options) => {
    asked.push([source, options.verifyOnly]);
    if (source === 'a8') throw new Error('net::ERR_CONNECTION_RESET');
    return { status: source === 'kdp' ? 'human_required' : 'ok', cause: source === 'kdp' ? 'human_2fa' : undefined };
  };
  const probe = async () => ({ status: 'auth_required', reason: 'fixture' });
  const results = await checkSources(WEEKLY_SOURCES, { root, relogin: true, probe, login });
  assert.deepEqual(results.map((r) => [r.source, r.status]), [['gsc', 'auth_required'], ['a8', 'network_error'], ['kdp', 'human_2fa'], ['rakuten', 'ok'], ['note', 'ok']]);
  assert.ok(asked.every(([, verifyOnly]) => verifyOnly === false));
  assert.equal(readAuthEvents(root).at(0).source, 'gsc');
  asked.length = 0;
  await checkSources(['kdp'], { root, probe, login });
  assert.deepEqual(asked, [['kdp', true]]);
}));

// 意図: 2026-12-12 の取得は閲覧数が pass・売上が verification_required だったのに、印が無ければ note は「有効・対象なし」と出ていた。
test('note: 売上だけ再確認が要るとき、閲覧数の成功を保ったまま、売上を要対応と取り直しの対象に残す', () => {
  const status = build({ history: [...HISTORY, withNote('2026-12-12T22:36:00.000Z', 'pass', 'verification_required')] });
  const note = row(status, 'note');
  assert.deepEqual([note.state, note.who, note.scope, note.consecutiveFailures], ['scope_blocked', 'owner', 'revenue', 0]);
  assert.deepEqual(note.scopes.map((s) => [s.label, s.ok]), [['閲覧数', true], ['売上', false]]);
  assert.deepEqual(note.stoppedJobs, ['note の売上の週次の取得']);
  assert.ok(status.lists.beforeWeekly.includes('note'));
  assert.deepEqual(recoverPlan(status, { required: true }).filter((p) => p.source === 'note').map((p) => [p.login, p.collect]), [[true, true]]);
  assert.deepEqual([status.metrics.scopes.note.revenue.passes, status.metrics.scopes.note.revenue.authFailures, status.metrics.sources.note.consecutiveFailures], [0, 1, 0]);
  // 画面で入れただけでは解除しない。売上を取得できたら解除する
  const login = { source: 'note', kind: 'login', by: 'human', outcome: 'ok', at: '2026-12-13T00:00:00.000Z' };
  const history = [...HISTORY, withNote('2026-12-12T22:36:00.000Z', 'pass', 'verification_required')];
  assert.equal(row(build({ history, events: [login] }), 'note').state, 'scope_blocked');
  const fixed = build({ history: [...history, withNote('2026-12-13T01:00:00.000Z', 'pass', 'pass')], events: [login] });
  assert.deepEqual([row(fixed, 'note').state, recoverPlan(fixed, { required: true }).some((p) => p.source === 'note')], ['valid', false]);
});

test('note: 閲覧数だけ落ちた回は売上の成功を保ち、取り直す前には再確認を通す。売上の項目が無い古い記録は失敗にしない', () => {
  const partial = build({ history: [...HISTORY, withNote('2026-12-16T00:00:00.000Z', 'report_incomplete', 'pass')] });
  assert.deepEqual(row(partial, 'note').scopes.map((s) => s.ok), [false, true]);
  assert.deepEqual([row(partial, 'note').state, row(partial, 'note').who], ['valid', 'none'], 'ログインの問題ではない');
  assert.deepEqual(recoverPlan(partial, { required: true }).filter((p) => p.source === 'note').map((p) => [p.login, p.collect]), [[true, true]], '再確認は 30 分で切れるので、開いて確かめてから取る');
  assert.deepEqual(row(build(), 'note').scopes.map((s) => s.ok), [true, null]);
  // 回線や応答の形の問題は、本人の対応にしない
  for (const code of ['report_schema_changed', 'collection_failed']) assert.notEqual(row(build({ history: [...HISTORY, withNote('2026-12-16T00:00:00.000Z', 'pass', code)] }), 'note').who, 'owner');
});

test('KDP: 本棚に入れても、レポートの画面が認証を求めていれば有効としない', () => {
  const status = build({ events: [{ source: 'kdp', kind: 'verify', outcome: 'reports_auth_required', at: '2026-12-16T00:00:00.000Z' }] });
  assert.equal(row(status, 'kdp').state, 'rejected');
});

test('成績: CI で取っていたころを混ぜず、段・通知・毎朝の定例は記録が始まってから数える', () => {
  const old = snap('2026-10-01T00:00:00.000Z', { gsc: 'auth_required' });
  const none = authMetrics({ snapshots: [old, ...HISTORY], events: [], now: NOW });
  assert.equal(none.sources.gsc.attempts, 2);
  assert.deepEqual([none.runs, none.notices, none.vaultFailures, none.daily], [null, null, null, null]);
  const at = '2026-12-16T00:00:00.000Z';
  const stage = (runId, scope, outcome) => ({ source: '_run', kind: 'stage', scope, outcome, runId, at });
  const m = authMetrics({ snapshots: HISTORY, now: NOW, events: [stage('1', 'push', 'failed'), stage('1', 'commit', 'ok'), stage('2', 'push', 'ok'), { source: 'slack', kind: 'notify', outcome: 'failed', at }, { source: 'mac', kind: 'notify', outcome: 'ok', at }],
    dailyRecords: [{ at: '2026-12-14T00:05:00.000Z', mode: 'auto', ok: true }, { at: '2026-12-14T05:00:00.000Z', mode: 'auto', ok: true }, { at: '2026-12-16T00:05:00.000Z', mode: 'auto', ok: false }] });
  assert.deepEqual(m.runs, { total: 2, saveFailed: 0, publishFailed: 1, noticeFailed: 0 });
  assert.deepEqual(m.notices, { total: 2, failed: 1 });
  assert.deepEqual([m.daily.expected, m.daily.ran, m.daily.ok], [3, 2, 1], '12-14・15・16 の 3 日のうち 15 日が抜けた。12-17 はまだ数えない');
  const table = formatAuthComparison(authMetrics({ snapshots: HISTORY, now: NOW, from: 0, until: Date.parse('2026-12-10') }), authMetrics({ snapshots: HISTORY, now: NOW, from: Date.parse('2026-12-10') }), '2026-12-10');
  assert.match(table, /\| gsc の取得 \| 1 \/ 1 \(100%\)・欠測 0 日 \| 0 \/ 1 \(0%\)・欠測 記録なし \|/);
});

test('反映が止まった記録があれば、状態に出す', () => {
  const status = build({ pending: { runId: '1', stage: 'push', at: null } });
  assert.match(formatAuthStatus(status), /取得した記録の反映: 途中で止まった/);
});

// 意図: 拒否された後に回線の失敗が記録されると「時間を置く」に変わり、本人の対応が画面と通知から消えていた。
test('拒否された後の通信の失敗は、本人の対応を打ち消さない。入れた後の通信の失敗は、待つだけにする', () => {
  const down = { source: 'gsc', kind: 'verify', outcome: 'network_error', at: '2026-12-16T00:00:00.000Z' };
  assert.deepEqual([row(build({ events: [down] }), 'gsc-ui').state, row(build({ events: [down] }), 'gsc-ui').who], ['rejected', 'owner']);
  const kdp = row(build({ events: [{ ...down, source: 'kdp' }] }), 'kdp');
  assert.deepEqual([kdp.state, kdp.who], ['network_error', 'wait']);
});

// 意図: cookie の期限切れは自動で直せるが、資格情報が無ければ毎朝の入り直しは何度やっても直らない。
test('期限切れでも、資格情報が無い・権限が足りないと分かっていれば本人の対応にする', () => {
  const preflight = { sources: PREFLIGHT.sources.map((s) => (s.source === 'kdp' ? session('kdp', 'expired') : s)) };
  assert.equal(row(build({ preflight }), 'kdp').who, 'auto');
  for (const outcome of ['no_credential', 'permission_denied', 'account_mismatch']) {
    const r = row(build({ preflight, events: [{ source: 'kdp', kind: 'login', by: 'credential-store', outcome, at: '2026-12-16T00:00:00.000Z' }] }), 'kdp');
    assert.deepEqual([r.state, r.who], [outcome, 'owner']);
  }
});

test('期限を読めないサービスは、8 日より前の成功を「いま有効」の根拠にしない', () => {
  assert.equal(row(build({ now: Date.parse('2026-12-19T00:00:00Z') }), 'rakuten').state, 'valid');
  const old = row(build({ now: Date.parse('2026-12-21T00:00:00Z') }), 'rakuten');
  assert.equal(old.state, 'unknown');
  assert.match(old.reason, /9 日前/);
});

test('実際に使えた記録で GitHub と R2 を判定し、権限が足りない部分を全体の成功に含めない', () => withRoot((root) => {
  const of = (id) => readAuthServices(REPO).filter((s) => s.id === id);
  const daily = (errors) => [{ at: '2026-12-17T00:05:00.000Z', mode: 'auto', ok: true, summary: { errors } }];
  const run = (id, over = {}) => row(build({ root, services: of(id), ...over }), id);
  assert.deepEqual([run('github', { daily: daily([]) }).state, run('github', { daily: daily(['gh run list: x']) }).state, run('github', { daily: null }).state], ['valid', 'unknown', 'unknown']);
  assert.equal(run('github', { daily: daily(['gh run list: x']) }).who, 'owner');
  assert.equal(run('r2', { events: [{ source: 'a8', kind: 'vault', outcome: 'ok', at: '2026-12-16T00:00:00.000Z' }] }).state, 'valid');
  assert.equal(run('r2').state, 'unknown');
  mkdirSync(join(root, 'data/cloudflare/snapshots'), { recursive: true });
  writeFileSync(join(root, 'data/cloudflare/history.csv'), 'date\n2026-12-16,1\n');
  const write = (googlebot) => writeFileSync(join(root, 'data/cloudflare/snapshots/2026-12-16.json'), JSON.stringify({ googlebot }));
  write({ status: 'unavailable', reason: "Actor 'token.abc123' does not have permission 'zone.analytics.read'" });
  const denied = run('cloudflare');
  assert.deepEqual([denied.state, denied.who, denied.causeLabel], ['scope_blocked', 'owner', 'Googlebot の集計の権限が足りない']);
  assert.deepEqual(denied.stoppedJobs, ['検索の巡回の計測'], '権限の足りない部分だけを止まった業務にする');
  assert.ok(!JSON.stringify(denied).includes('abc123'), '理由の本文 (トークンの ID を含む) を写さない');
  write({ status: 'ok' });
  assert.equal(run('cloudflare').state, 'valid');
  // Instagram: 投稿が 0 件でも入るアカウントの記録で、認証と投稿の権限を見る
  const ig = (permissions) => { mkdirSync(join(root, 'data/sns/metric-snapshots/2026-12-17'), { recursive: true }); writeFileSync(join(root, 'data/sns/metric-snapshots/2026-12-17/account.json'), JSON.stringify({ permissions })); };
  mkdirSync(join(root, 'data/sns/metric-snapshots/2026-12-17'), { recursive: true });
  assert.equal(run('instagram').state, 'valid', 'アカウントの記録が無い週は権限について何も言わない');
  ig({ publish: 'denied', insights: 'ok' });
  assert.deepEqual([run('instagram').state, run('instagram').who, run('instagram').stoppedJobs], ['scope_blocked', 'owner', ['Instagram の予約投稿']]);
  ig({ publish: 'ok', insights: 'ok' });
  assert.equal(run('instagram').state, 'valid');
  // 生の記録が R2 へ移って手元に無いときは、権限が足りているとは言わない
  rmSync(join(root, 'data/cloudflare/snapshots'), { recursive: true });
  assert.match(run('cloudflare').reason, /確かめられない/);
}));

// 意図: 取得そのものが動かなかった週は失敗の記録も残らず、画面は前の週の成功のまま「有効」と出る。
test('土曜の昼を過ぎても試していない取得元を、取得が動いていないと知らせ、直ったら 1 回だけ知らせる', () => {
  const saturday = Date.parse('2026-12-19T02:00:00Z'); // 11:00 JST。まだ締め切り前
  assert.deepEqual(build({ now: saturday }).alerts, []);
  const missed = build({ now: saturday + 2 * 3600000 });
  assert.deepEqual(missed.alerts.map((a) => [a.id, a.recovery]), [['weekly-missing', 'npm run weekly:collect']]);
  const plan = planAuthNotices(missed, {}, saturday);
  assert.ok(plan.items.some((i) => i.id === 'weekly-missing'));
  const now = Date.parse('2026-12-19T05:00:00Z');
  const done = build({ now, history: [...HISTORY, snap('2026-12-19T04:00:00.000Z', { gsc: 'pass', a8: 'pass', kdp: 'pass', note: 'pass', rakuten: 'pass' })] });
  const after = planAuthNotices(done, plan.next, now);
  assert.ok(after.recovered.some((r) => r.label === '土曜の取得'));
  assert.ok(!after.next['weekly-missing']);
  // 1 つだけ取り直しても、残りが動いていないことは隠れない
  const partial = build({ now, history: [...HISTORY, snap('2026-12-19T04:00:00.000Z', { a8: 'pass' })] });
  assert.match(partial.alerts[0].reason, /KDP/);
  assert.doesNotMatch(partial.alerts[0].reason, /A8/);
});

test('通知を出せなかった回は、知らせたことにせず次の回に出し直す。続いている日数は保つ', () => {
  const first = planAuthNotices(build(), {}, NOW - 2 * DAY);
  const at = new Date(NOW - DAY).toISOString();
  const tried = Object.fromEntries(Object.entries(first.next).map(([id, n]) => [id, { ...n, at }]));
  assert.equal(planAuthNotices(build(), tried, NOW).items.length, 0);
  const again = planAuthNotices(build(), withdrawNotices(tried, at), NOW);
  assert.ok(again.items.length > 0);
  assert.equal(again.items[0].unresolvedDays, 2);
});

// 意図: 印の解除は、状態を書き込む実行 (--write) のときだけ。画面や status で見ただけで安全策が消えてはいけない。
test('状態を読むだけでは失敗の印を消さない', () => withRoot((root) => {
  writeFileSync(failMarkPath(root, 'a8'), '2026-12-11T22:35:02.968Z login_failed\n');
  const history = [...HISTORY, snap('2026-12-16T00:00:00.000Z', { a8: 'pass' })];
  const read = buildAuthStatus({ root, now: NOW, services, history, events: [], cards: [] });
  assert.equal(row(read, 'a8').state, 'autologin_failed');
  assert.ok(existsSync(failMarkPath(root, 'a8')));
  buildAuthStatus({ root, now: NOW, services, history, events: [], cards: [], release: true });
  assert.ok(!existsSync(failMarkPath(root, 'a8')));
  assert.match(readFileSync(join(REPO, 'packages/ops/src/measurement/session-preflight.mjs'), 'utf8'), /release: args\.includes\('--write'\)/);
}));

test('note と KDP の期限切れは自動で復旧し、本人対応の通知に含めない', () => {
  const status = build({ events: ['note', 'kdp'].map((source) => ({ source, kind: 'verify', outcome: 'session_expired', at: '2026-12-17T01:00:00.000Z' })) });
  assert.deepEqual(['note', 'kdp'].map((id) => [row(status, id).state, row(status, id).who]), [['rejected', 'auto'], ['rejected', 'auto']]);
  assert.equal(planAuthNotices(status, {}, NOW).items.some(s => ['note', 'kdp'].includes(s.id)), false);
});

test('X の期限間近は通知せず、本人確認待ちでは通知する', () => {
  const status = build({ preflight: { sources: [session('x', 'expiring')] } });
  assert.equal(row(status, 'x').who, 'auto');
  const stopped = build({ events: [{ source: 'x', kind: 'login', outcome: 'human_2fa', at: '2026-12-17T01:00:00.000Z' }] });
  assert.ok(planAuthNotices(stopped, {}, NOW).items.some(s => s.id === 'x'));
});

test('Slack の案: 反映の停止が解けたことも 1 回だけ出す', () => {
  const stuck = slackNotifications(build({ pending: { runId: '1', stage: 'push', at: '2026-12-16T00:00:00Z' } }), [], NOW)[0];
  const done = slackNotifications(build(), stuck.keys, NOW)[0];
  assert.match(done.text, /直ったサービス\*: 取得した記録の反映/);
  assert.deepEqual(slackNotifications(build(), [...stuck.keys, ...done.keys], NOW), []);
});
