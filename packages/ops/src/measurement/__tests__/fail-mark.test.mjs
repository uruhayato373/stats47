// 自動ログインの失敗印と、失敗の分け方のテスト。
// 意図: 印はアカウントロックを防ぐ安全策なので、時間の経過や一括操作では消えず、印と同じ範囲の実際の成功でだけ消える。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { canRelease, failMarkPath, readFailMark, releaseFailMarks, writeFailMark } from '../fail-mark.mjs';
import { readAuthEvents, recordAuthEvent } from '../auth-events.mjs';
import { browserPid, challengeCause, classifyLoginOutcome, errorState, LOGIN, openPage, refresh } from '../refresh-session.mjs';

const MARK_AT = '2026-12-11T22:35:02.968Z';
const LATER = '2026-12-12T22:00:00.000Z';
function withRoot(fn) {
  const root = mkdtempSync(join(tmpdir(), 'stats47-fail-mark-'));
  mkdirSync(join(root, '.local/authenticated-measurement'), { recursive: true });
  return Promise.resolve(fn(root)).finally(() => rmSync(root, { recursive: true, force: true }));
}

test('原因と範囲の無い古い印も読める。note の印は売上だけを止めている', () => withRoot((root) => {
  writeFileSync(failMarkPath(root, 'a8'), `${MARK_AT} login_failed\n`);
  writeFileSync(failMarkPath(root, 'note'), `${MARK_AT} login_failed\n`);
  writeFileSync(failMarkPath(root, 'kdp'), 'broken');
  assert.deepEqual(readFailMark(root, 'a8'), { at: MARK_AT, status: 'login_failed', cause: 'auth_failed', scope: 'login' });
  assert.equal(readFailMark(root, 'note').scope, 'revenue');
  assert.ok(readFailMark(root, 'kdp').at, '壊れた印も「印あり」のまま扱う');
  assert.equal(readFailMark(root, 'rakuten'), null);
  writeFailMark(root, 'a8', { status: 'human_required', cause: 'captcha' });
  assert.equal(readFailMark(root, 'a8').cause, 'captcha');
}));

test('印は、印より後の取得が同じ範囲まで成功したときだけ消える', () => withRoot((root) => {
  const mark = { at: MARK_AT, scope: 'login' };
  assert.equal(canRelease(mark, { status: 'pass', observedAt: LATER }).ok, true);
  assert.equal(canRelease(mark, { status: 'pass', observedAt: '2026-12-05T00:00:00Z' }).ok, false, '印より前の成功では消さない');
  assert.equal(canRelease(mark, { status: 'failed', code: 'auth_required', observedAt: LATER }).ok, false);
  assert.equal(canRelease(mark, null).ok, false);
  for (const source of ['a8', 'note']) writeFileSync(failMarkPath(root, source), `${MARK_AT} login_failed\n`);
  // note は閲覧数が取れても (pass)、売上が読めていなければ印を残す (2026-12-12 の実際の形)
  const results = releaseFailMarks(root, { sources: [
    { source: 'a8', status: 'pass', observedAt: LATER },
    { source: 'note', status: 'pass', observedAt: LATER, quality: { revenueStatus: 'verification_required' } }] });
  assert.deepEqual(results.map((r) => [r.source, r.released]), [['a8', true], ['note', false]]);
  assert.ok(!existsSync(failMarkPath(root, 'a8')));
  assert.ok(existsSync(failMarkPath(root, 'note')));
  assert.equal(readAuthEvents(root).at(-1).kind, 'mark-cleared');
}));

test('出来事の記録に、決めた項目の短い識別子以外を書かない', () => withRoot((root) => {
  recordAuthEvent(root, /** @type {any} */ ({ source: 'a8', kind: 'login', outcome: 'error: password=SECRET FIXTURE', cookie: 'SECRET-FIXTURE', user: 'someone' }));
  const text = readFileSync(join(root, '.local/session-preflight/events.jsonl'), 'utf8');
  assert.doesNotMatch(text, /SECRET|someone|cookie/);
  assert.match(text, /"outcome":"redacted"/);
}));

/** A8 の流れの偽ブラウザ。gotos は開くたびの結果 (Error か HTTP の状態)、afterSubmit は送信後の URL */
function a8Flow(root, { gotos = [], passwordVisible = true, url = 'https://auth.a8.net/realms/a8/login', afterSubmit = null, codeScreen = false, signals = {} } = {}) {
  let current = url;
  const calls = { fill: 0, click: 0, goto: 0, wait: [], credentials: 0 };
  const page = {
    goto: async () => {
      calls.goto++;
      const next = gotos.shift();
      if (next instanceof Error) throw next;
      return { status: () => next ?? 200 };
    },
    url: () => current, waitForTimeout: async (ms) => { calls.wait.push(ms); }, waitForLoadState: async () => {}, waitForSelector: async () => {},
    screenshot: async () => Buffer.from(''),
    locator: (selector) => ({ first: () => ({ isVisible: async () => (selector.includes('one-time-code') ? codeScreen && current === afterSubmit : passwordVisible), check: async () => {} }) }),
    fill: async () => { calls.fill++; },
    click: async () => { calls.click++; if (afterSubmit) current = afterSubmit; },
    evaluate: async (fn) => String(fn).includes('role=alert') ? [] : { hasPassword: passwordVisible && current === url, hasChallenge: false, hasReady: true, ...signals },
  };
  const chromiumImpl = { launchPersistentContext: async () => ({ pages: () => [page], addCookies: async () => {}, close: async () => {},
    storageState: async () => ({ cookies: [{ name: 'f', value: 'v', domain: '.a8.net', path: '/' }], origins: [] }) }) };
  return { calls, opts: { root, chromiumImpl, readCredentialImpl: () => { calls.credentials++; return { user: 'fixture-user@example.com', password: 'fixture-password' }; } } };
}
const marked = (root, source = 'a8') => existsSync(failMarkPath(root, source));

test('別のホストから共用口座の入力フォームが返されても送らない', () => withRoot(async root => {
  const flow = a8Flow(root, { url: 'https://example.org/auth.a8.net' });
  assert.equal((await refresh('a8', flow.opts)).status, 'human_required');
  assert.equal(flow.calls.fill, 0);
  assert.equal(flow.calls.click, 0);
}));

test('通信の失敗は回数の上限までやり直し、ID/PW を読まず、印も書かない', () => withRoot(async (root) => {
  const down = () => new Error('page.goto: net::ERR_INTERNET_DISCONNECTED');
  const flow = a8Flow(root, { gotos: [down(), down(), down(), down()] });
  const result = await refresh('a8', flow.opts);
  assert.equal(result.status, 'network_error');
  assert.equal(flow.calls.goto, 3, '1 回 + やり直し 2 回で止める');
  assert.equal(flow.calls.credentials, 0);
  assert.ok(!marked(root));
  const outage = a8Flow(root, { gotos: [503, 503, 503] });
  assert.equal((await refresh('a8', outage.opts)).status, 'service_outage');
  assert.ok(!marked(root));
  // 一度切れても戻れば続ける
  const page = { goto: async () => { if (!page.tried) { page.tried = true; throw down(); } }, waitForTimeout: async () => {} };
  assert.equal(await openPage(/** @type {any} */ (page), 'https://example.com'), 'ok');
}));

test('ID/PW を送って入れなければ 1 回で止めて印を書き、次は送らない', () => withRoot(async (root) => {
  const flow = a8Flow(root);
  const result = await refresh('a8', flow.opts);
  assert.deepEqual([result.status, result.cause, result.submitted], ['login_failed', 'auth_failed', true]);
  assert.equal(flow.calls.click, 1);
  assert.equal(readFailMark(root, 'a8').cause, 'auth_failed');
  const again = a8Flow(root);
  assert.equal((await refresh('a8', again.opts)).status, 'blocked');
  assert.equal(again.calls.credentials, 0);
  assert.doesNotMatch(JSON.stringify([result, readAuthEvents(root)]) + readFileSync(failMarkPath(root, 'a8'), 'utf8'), /fixture-(user|password)/);
}));

test('入力欄が見つからず送れなかったら「ID/PW が違う」としない。2 回続いたら止める', () => withRoot(async (root) => {
  const first = await refresh('a8', a8Flow(root, { passwordVisible: false }).opts);
  // 1 回目は読み込み中だっただけかもしれないので、画面の変更 (本人の対応) とは記録しない
  assert.deepEqual([first.status, first.cause, first.submitted], ['undetermined', 'undetermined', false]);
  assert.ok(!marked(root));
  await refresh('a8', a8Flow(root, { passwordVisible: false }).opts);
  assert.equal(readFailMark(root, 'a8').cause, 'ui_changed');
}));

test('送信の後に回線が切れても「ID/PW が違う」としないが、送り直しは続けない', () => withRoot(async (root) => {
  const lost = () => a8Flow(root, { afterSubmit: 'chrome-error://chromewebdata/' });
  assert.equal((await refresh('a8', lost().opts)).cause, 'network_error');
  assert.ok(!marked(root));
  await refresh('a8', lost().opts);
  assert.ok(marked(root), '2 回続いたら止める');
}));

test('2 段階認証と CAPTCHA を分け、どちらも突破せずに止める', () => withRoot(async (root) => {
  const code = a8Flow(root, { signals: { hasChallenge: true, challengeKind: 'code' } });
  assert.equal((await refresh('a8', code.opts)).cause, 'human_2fa');
  assert.equal(code.calls.fill, 0);
  assert.equal(code.calls.credentials, 0);
  rmSync(failMarkPath(root, 'a8'));
  // 文言で見分けられなくても、コードの入力欄があれば二段階認証として止める (「ID/PW の誤り」にしない)
  const field = a8Flow(root, { codeScreen: true, afterSubmit: 'https://auth.a8.net/realms/a8/login-actions/authenticate' });
  assert.equal((await refresh('a8', field.opts)).cause, 'human_2fa');
  rmSync(failMarkPath(root, 'a8'));
  const captcha = a8Flow(root, { signals: { hasChallenge: true, challengeKind: 'captcha' } });
  assert.equal((await refresh('a8', captcha.opts)).cause, 'captcha');
  assert.equal(challengeCause('https://www.amazon.co.jp/errors/validateCaptcha', null), 'captcha');
  assert.equal(challengeCause('https://www.amazon.co.jp/ap/mfa', null), 'human_2fa');
}));

// 意図: A8 は 2026-12-08 にログイン方法を変え、旧い欄を探す処理は何も送れないまま「ID/PW の誤り」と記録していた。
test('A8: 切り替え前の ID は送らず、切り替えの案内の画面を「入れた」と数えない', () => withRoot(async (root) => {
  const flow = a8Flow(root);
  const result = await refresh('a8', { ...flow.opts, readCredentialImpl: () => ({ user: 'a00000000000', password: 'fixture-password' }) });
  assert.equal(result.status, 'no_credential');
  assert.equal(flow.calls.fill, 0);
  assert.ok(!marked(root));
  const at = (url) => classifyLoginOutcome('a8', { url, hasPassword: false, hasChallenge: false, hasReady: true });
  assert.equal(at('https://media-console.a8.net/home'), 'ok');
  for (const url of ['https://media-console.a8.net/sso-migration', 'https://media-console.a8.net/sso/callback?code=x', 'https://auth.a8.net/realms/a8/login-actions/authenticate']) assert.notEqual(at(url), 'ok', url);
}));

test('前に出すのは、そのプロファイルを開いているブラウザ本体だけ', () => {
  const ps = ['  11 /Chrome --user-data-dir=/r/.local/playwright-a8-profile-old about:blank', '  12 /Chrome Helper --type=renderer --user-data-dir=/r/.local/playwright-a8-profile', '  13 /Chrome --user-data-dir=/r/.local/playwright-a8-profile --remote-debugging-pipe'].join('\n');
  assert.equal(browserPid(ps, '/r/.local/playwright-a8-profile'), 13);
  assert.equal(browserPid(ps, '/r/.local/playwright-note-profile'), null);
});

test('--verify-only は ID/PW を読まず、印があっても確かめ、印を変えない', () => withRoot(async (root) => {
  writeFileSync(failMarkPath(root, 'a8'), `${MARK_AT} login_failed\n`);
  const expired = a8Flow(root);
  assert.equal((await refresh('a8', { ...expired.opts, verifyOnly: true })).status, 'session_expired');
  const ok = a8Flow(root, { url: LOGIN.a8.checkUrl, passwordVisible: false });
  assert.equal((await refresh('a8', { ...ok.opts, verifyOnly: true })).status, 'ok');
  assert.equal(expired.calls.credentials + ok.calls.credentials, 0);
  assert.ok(marked(root));
}));

test('例外の文から、使用中のプロファイルと通信の失敗を分ける', () => {
  assert.equal(errorState('Failed to create a ProcessSingleton for your profile directory'), 'profile_in_use');
  assert.equal(errorState('net::ERR_CONNECTION_RESET'), 'network_error');
  assert.equal(errorState('something else'), 'error');
});
