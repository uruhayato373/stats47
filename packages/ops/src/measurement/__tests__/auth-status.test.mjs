// 認証の状態のまとめ・成績・通知・復旧の入口のテスト。実サービス・実プロファイル・実際の送信を使わない。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { authMetrics, formatAuthMetrics } from '../auth-metrics.mjs';
import { buildAuthStatus, newestRecordDate, overlayState, readAuthServices } from '../auth-status.mjs';
import { macNotice, planAuthNotices, slackNotifications } from '../auth-notify.mjs';
import { checkSources, loginCommand, recover, recoverPlan, WEEKLY_SOURCES } from '../auth-cli.mjs';
import { readAuthEvents, recordAuthEvent } from '../auth-events.mjs';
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
const build = (over = {}) => buildAuthStatus({ root: REPO, now: NOW, services, history: HISTORY, preflight: PREFLIGHT, events: [], cards: [], ...over });
const row = (status, id) => status.services.find((r) => r.id === id);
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
  assert.match(formatAuthMetrics(m), /自動の入り直し: 記録なし/);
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
  const run = (command, args) => { calls.push(args.join(' ')); return args.includes('a8') && args.includes('--wait-human') ? 1 : 0; };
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
  const runWith = (outcome) => recover({ root, plan, log: () => {}, run: (_, args) => {
    if (!args.join(' ').includes('measurement-collect-local')) return 0;
    recordAuthEvent(root, { source: 'gsc', kind: 'collect', outcome, at: new Date(Date.now() + 1000).toISOString() });
    return 1;
  } }).collected;
  assert.equal(runWith('auth_required'), false);
  assert.equal(runWith('ok'), true);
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
