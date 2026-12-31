import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { RELOGIN_SOURCES, RELOGIN_STATES, formatRelogin, reloginExpired, reloginPlan } from '../relogin-expired.mjs';
import { runPreflight } from '../session-preflight.mjs';
import { LOGIN, notify } from '../refresh-session.mjs';

/**
 * 朝の入り直し (2026-11-30 オーナー承認)。切れている自動ログイン対象 だけを refresh-session.mjs で 1 回ずつ入り直す。
 * ここでは refresh-session.mjs を起動しない (偽の exec を渡す)。ブラウザ・資格情報ストア・ネットワークを使わない。
 */

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const preflightOf = (states) => ({ sources: Object.entries(states).map(([source, state]) => ({ source, state, reason: `${state} の理由` })) });
const okExec = (calls) => (command, args) => { calls.push(args.slice(1)); return `${JSON.stringify({ source: args[1], status: 'ok', loggedInBy: 'credential-store' })}\n`; };

// 意図: 入り直すのは「切れている」ときだけ。まだ使えるもの・切れている証拠が無いもの・失敗印があるものでブラウザを開かない。
test('切れている取得元だけを入り直しの対象にする', () => {
  const plan = reloginPlan(preflightOf({ a8: 'expired', kdp: 'valid', note: 'expiring' }), ['a8','kdp','note']);
  assert.deepEqual(plan.map((p) => [p.source, p.action]), [['a8', 'relogin'], ['kdp', 'skip'], ['note', 'skip']]);
  const others = reloginPlan(preflightOf({ a8: 'unknown', kdp: 'autologin_failed' }), ['a8','kdp','note']);
  assert.deepEqual(others.map((p) => [p.source, p.action]), [['a8', 'skip'], ['kdp', 'blocked'], ['note', 'skip']]);
  assert.match(others[2].reason, /対象に無い/);
  assert.deepEqual([...RELOGIN_STATES], ['expired']);
});

// 意図: 自動ログイン対象と一致させる。Googleは本人が対応する。
test('自動の対象だけが朝の確認に含まれる', () => {
  assert.deepEqual([...RELOGIN_SOURCES].sort(), Object.keys(LOGIN).sort());
  for (const source of RELOGIN_SOURCES) assert.ok(LOGIN[source], source);
  const calls = [];
  const outcome = reloginExpired({ root: REPO, preflight: preflightOf({ a8: 'valid', kdp: 'valid', note: 'valid', gsc: 'expired', afb: 'expired' }), exec: okExec(calls) });
  assert.deepEqual(calls, []);
  assert.equal(outcome.ok, true);
});

// 意図: 1 取得元につき 1 回だけ、人待ち (--wait-human) なしで起動する。1 つが通らなくても次の取得元は試す。再試行しない。
test('取得元ごとに 1 回だけ起動し、1 つが失敗しても次へ進む', () => {
  const calls = [];
  const exec = (command, args) => {
    calls.push([command === process.execPath, ...args.map((a) => a.replace(REPO, ''))]);
    if (args[1] === 'a8') throw Object.assign(new Error('Command failed'), { stdout: `${JSON.stringify({ source: 'a8', status: 'login_failed', reason: 'ID/PW が通らなかった' })}\n` });
    return `${JSON.stringify({ source: args[1], status: 'ok', loggedInBy: 'credential-store' })}\n`;
  };
  const outcome = reloginExpired({ root: REPO, preflight: preflightOf({ a8: 'expired', kdp: 'expired', note: 'expired' }), exec });
  assert.deepEqual(calls, ['a8', 'kdp', 'note'].map((s) => [true, 'packages/ops/src/measurement/refresh-session.mjs', s]));
  assert.deepEqual(outcome.results.filter(r => r.state).map((r) => [r.source, r.status]), [['a8', 'login_failed'], ['kdp', 'ok'], ['note', 'ok']]);
  assert.equal(outcome.ok, false);
  assert.match(formatRelogin(outcome), /a8: 切れている — 入り直す → login_failed \(ID\/PW が通らなかった\)/);
});

test('結果の行を読めない・起動できないときは失敗として扱う', () => {
  const noLine = reloginExpired({ root: REPO, preflight: preflightOf({ a8: 'expired' }), sources: ['a8'], exec: () => 'not json\n' });
  assert.deepEqual([noLine.results[0].status, noLine.ok], ['error', false]);
  const crashed = reloginExpired({ root: REPO, preflight: preflightOf({ a8: 'expired' }), sources: ['a8'], exec: () => { throw new Error('spawn ENOENT'); } });
  assert.deepEqual([crashed.results[0].status, crashed.results[0].detail, crashed.ok], ['error', 'spawn ENOENT', false]);
});

test('--dry-run は対象を出すだけで起動しない', () => {
  const calls = [];
  const outcome = reloginExpired({ root: REPO, sources: ['a8','kdp','note'], preflight: preflightOf({ a8: 'expired', kdp: 'autologin_failed', note: 'valid' }), exec: okExec(calls), dryRun: true });
  assert.deepEqual(calls, []);
  assert.equal(outcome.ok, true);
  assert.equal(formatRelogin(outcome), 'a8: 切れている — 入り直す\nkdp: 自動ログイン失敗の印あり — 入り直さない (失敗印)\nnote: 有効 — 入り直さない');
});

// 意図: 失敗印 (.autologin-failed) がある間は、cookie が切れていても朝の入り直しを試さない (アカウントロックを避ける)。
// 事前確認の実物 (runPreflight) を通して、ファイルの状態から起動の有無までを確かめる。
test('失敗印がある取得元は、切れていても起動しない (事前確認の実物を通す)', () => {
  const root = mkdtempSync(join(tmpdir(), 'relogin-expired-test-'));
  try {
    const now = Date.parse('2026-11-30T00:00:00Z');
    const config = { sessions: {
      a8: { label: 'A8.net', refreshSource: 'a8', state: 'playwright-a8-state.json', domains: ['a8.net'], authCookies: ['JSESSIONID'] },
      kdp: { label: 'KDP', refreshSource: 'kdp', state: 'playwright-kdp-state.json', domains: ['amazon.co.jp'], authCookies: ['at-acbjp'] },
      note: { label: 'note', refreshSource: 'note', state: 'playwright-note-state.json', domains: ['note.com'], authCookies: ['_note_session_v5'] },
    } };
    mkdirSync(join(root, '.local/authenticated-measurement'), { recursive: true });
    const state = (name, cookies) => writeFileSync(join(root, '.local', `playwright-${name}-state.json`), JSON.stringify({ cookies }));
    state('a8', [{ name: '_ga', domain: '.a8.net', expires: now / 1000 + 86400 }]); // 認証 cookie が無い = 切れている
    state('kdp', [{ name: 'at-acbjp', domain: '.amazon.co.jp', expires: now / 1000 - 60 }]); // 期限切れ + 失敗印
    state('note', [{ name: '_note_session_v5', domain: '.note.com', expires: now / 1000 + 30 * 86400 }]); // 有効
    writeFileSync(join(root, '.local/authenticated-measurement/kdp.autologin-failed'), '2026-11-20T22:35:03.246Z human_required\n');

    const preflight = runPreflight({ root, now, config });
    assert.deepEqual(preflight.sources.map((s) => [s.source, s.state]), [['a8', 'expired'], ['kdp', 'autologin_failed'], ['note', 'valid']]);
    const calls = [];
    const outcome = reloginExpired({ root, preflight, exec: okExec(calls) });
    assert.deepEqual(calls, [['a8']]);
    assert.deepEqual(outcome.results.filter(r => r.state).map((r) => [r.source, r.action]), [['a8', 'relogin'], ['kdp', 'blocked'], ['note', 'skip']]);
    assert.equal(outcome.ok, true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// 意図: この段は資格情報にもブラウザにも触れない。触れるのは refresh-session.mjs だけ (起動するだけ)。
test('入り直しの段は資格情報・ブラウザを直接扱わず、人待ちの旗を付けない', () => {
  const src = readFileSync(join(REPO, 'packages/ops/src/measurement/relogin-expired.mjs'), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
  assert.doesNotMatch(src, /credential-store|readCredential|playwright|launchPersistentContext|security'|--wait-human|--headed|rmSync|unlink/);
});

// 意図: 日次タスクの中では通知を出さずファイルへ溜め、最後の 1 通にまとめる (refresh-session・session-preflight の通知の出口)。
test('notify は STATS47_NOTICE_FILE があれば通知を出さずに 1 行で溜める', () => {
  const dir = mkdtempSync(join(tmpdir(), 'notify-test-'));
  const file = join(dir, 'notices.txt');
  const before = process.env.STATS47_NOTICE_FILE;
  try {
    process.env.STATS47_NOTICE_FILE = file;
    notify('a8: login_failed — ID/PW が通らなかった');
    notify('2 行の\n文');
    assert.equal(readFileSync(file, 'utf8'), 'a8: login_failed — ID/PW が通らなかった\n2 行の 文\n');
  } finally {
    if (before === undefined) delete process.env.STATS47_NOTICE_FILE; else process.env.STATS47_NOTICE_FILE = before;
    rmSync(dir, { recursive: true, force: true });
  }
});
