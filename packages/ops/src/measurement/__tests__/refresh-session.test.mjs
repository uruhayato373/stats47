import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyLoginOutcome, LOGIN, passTotpIfOffered, refresh } from '../refresh-session.mjs';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { parseKeychainAccount, totpCode } from '../credential-store.mjs';

/** 売上 API の応答の偽物 (金額は架空) */
const SALES_OK = { status: 200, body: { data: { start_date: '2026/12/01', total_current_month_sales: 0, total_sales: [] } } };
const NEEDS_REAUTH = { status: 403, body: { error: { code: 'user_verification_needed' } } };

test('failed automatic login stays paused; explicit human recovery saves only a verified session', async () => {
  const root = mkdtempSync(join(tmpdir(), 'stats47-human-recovery-'));
  const dir = join(root, '.local/authenticated-measurement');
  mkdirSync(dir, { recursive: true });
  const marker = join(dir, 'note.autologin-failed');
  writeFileSync(marker, 'previous automated failure');
  let opens = 0, checks = 0, validState = true;
  const page = {
    goto: async () => {}, url: () => LOGIN.note.checkUrl, waitForTimeout: async () => {},
    evaluate: async (fn) => String(fn).includes('current_user') ? true : String(fn).includes('stats/sales') ? SALES_OK : { hasPassword: checks++ === 0, hasChallenge: checks < 2, hasReady: true },
  };
  const chromiumImpl = { launchPersistentContext: async () => {
    opens++;
    return { pages: () => [page], addCookies: async () => {}, storageState: async () => ({ cookies: validState ? [{ name: 'fixture', value: 'test', domain: '.note.com', path: '/' }] : [], origins: [] }), close: async () => {} };
  } };
  const opts = { root, headed: true, chromiumImpl };
  try {
    assert.equal((await refresh('note', { ...opts, waitHuman: false })).status, 'blocked');
    assert.equal(opens, 0);
    assert.ok(existsSync(marker));
    const recovered = await refresh('note', { ...opts, waitHuman: true });
    assert.equal(recovered.status, 'ok');
    assert.equal(recovered.loggedInBy, 'human');
    assert.equal(checks, 2);
    assert.ok(!existsSync(marker));
    assert.ok(existsSync(join(root, '.local/playwright-note-state.json')));
    writeFileSync(marker, 'another failure');
    validState = false;
    await assert.rejects(refresh('note', { ...opts, waitHuman: true }), /session_missing/);
    assert.ok(existsSync(marker));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('ログイン後に管理画面へ着地しパスワード欄が無ければ ok', () => {
  assert.equal(classifyLoginOutcome('a8', { url: 'https://media-console.a8.net/home', hasPassword: false, hasChallenge: false }), 'ok');
  assert.equal(classifyLoginOutcome('moshimo', { url: 'https://af.moshimo.com/af/shop/index', hasPassword: false, hasChallenge: false }), 'ok');
});

test('再認証画面やログイン画面に留まれば login_failed (自動で再試行しない根拠)', () => {
  assert.equal(classifyLoginOutcome('a8', { url: 'https://media-console.a8.net/re-authentication', hasPassword: true, hasChallenge: false }), 'login_failed');
  assert.equal(classifyLoginOutcome('moshimo', { url: 'https://af.moshimo.com/af/shop/login', hasPassword: true, hasChallenge: false }), 'login_failed');
});

test('管理画面の URL でもパスワード欄が残っていれば ok にしない', () => {
  assert.equal(classifyLoginOutcome('a8', { url: 'https://media-console.a8.net/home', hasPassword: true, hasChallenge: false }), 'login_failed');
});

test('CAPTCHA / 2FA は突破せず human_required', () => {
  assert.equal(classifyLoginOutcome('a8', { url: 'https://www.a8.net/', hasPassword: true, hasChallenge: true }), 'human_required');
});

test('キーチェーン属性からアカウント名だけを取り出す', () => {
  const out = 'keychain: "/x.keychain-db"\nattributes:\n    "acct"<blob>="user123"\n    "svce"<blob>="stats47-measurement-a8"\n';
  assert.equal(parseKeychainAccount(out), 'user123');
  assert.equal(parseKeychainAccount('no attrs'), null);
});

// KDP (2026-09-27 追加)。意図: 2FA・追加確認・CAPTCHA の画面を「ログイン失敗」と取り違えず、人の確認として止める。
test('KDP: bookshelf without a password field is ok; Amazon MFA / CVF / CAPTCHA pages are human_required', () => {
  const none = { hasPassword: false, hasChallenge: false };
  assert.equal(classifyLoginOutcome('kdp', { url: 'https://kdp.amazon.co.jp/ja_JP/bookshelf', ...none }), 'ok');
  assert.equal(classifyLoginOutcome('kdp', { url: 'https://www.amazon.co.jp/ap/mfa?arb=x', ...none }), 'human_required');
  assert.equal(classifyLoginOutcome('kdp', { url: 'https://www.amazon.co.jp/ap/cvf/request', ...none }), 'human_required');
  assert.equal(classifyLoginOutcome('kdp', { url: 'https://www.amazon.co.jp/errors/validateCaptcha', ...none }), 'human_required');
  // パスワード欄が残ったままのサインイン画面は ID/PW 不一致として 1 回で止める
  assert.equal(classifyLoginOutcome('kdp', { url: 'https://www.amazon.co.jp/ap/signin', hasPassword: true, hasChallenge: false }), 'login_failed');
  // KDP の URL でもサインイン画面の途中なら ok にしない
  assert.equal(classifyLoginOutcome('kdp', { url: 'https://kdp.amazon.co.jp/ap/signin', ...none }), 'login_failed');
});

// TOTP (2026-09-28)。意図: 認証アプリ方式の 2FA 画面でだけコードを入れ、秘密鍵が無い・画面が違うときは何もしない
// (呼び側が human_required で止める)。CAPTCHA や追加確認 (/ap/cvf) をコード入力で通そうとしない。
function fakePage(url, { otpVisible = true } = {}) {
  const calls = [];
  const locator = (selector) => ({
    first: () => ({
      isVisible: async () => selector === LOGIN.kdp.otp.input && otpVisible,
      fill: async (value) => calls.push(['fill', selector, value]),
      check: async () => calls.push(['check', selector]),
    }),
  });
  return {
    calls,
    url: () => url,
    locator,
    click: async (selector) => calls.push(['click', selector]),
    waitForLoadState: async () => {},
    waitForTimeout: async () => {},
  };
}

test('KDP の認証アプリ 2FA 画面では TOTP を計算して 1 回だけ入力する', async () => {
  const secret = 'JBSWY3DPEHPK3PXP';
  const page = fakePage('https://www.amazon.co.jp/ap/mfa?arb=x');
  const before = totpCode(secret);
  assert.equal(await passTotpIfOffered(page, LOGIN.kdp, { user: 'u', password: 'p', totpSecret: secret }), true);
  const fill = page.calls.find(([kind]) => kind === 'fill');
  assert.equal(fill[1], LOGIN.kdp.otp.input);
  // 30 秒の境界をまたいだ場合も、前後どちらかのコードと一致する
  assert.ok([before, totpCode(secret)].includes(fill[2]));
  assert.deepEqual(page.calls.filter(([kind]) => kind === 'click').map(([, s]) => s), [LOGIN.kdp.otp.submit]);
});

test('TOTP 秘密鍵が無い・2FA 以外の画面・入力欄が見えないときは何もしない', async () => {
  const cred = { user: 'u', password: 'p', totpSecret: 'JBSWY3DPEHPK3PXP' };
  for (const [page, c] of [
    [fakePage('https://www.amazon.co.jp/ap/mfa'), { ...cred, totpSecret: null }],
    [fakePage('https://www.amazon.co.jp/ap/cvf/request'), cred],
    [fakePage('https://www.amazon.co.jp/errors/validateCaptcha'), cred],
    [fakePage('https://www.amazon.co.jp/ap/mfa', { otpVisible: false }), cred],
  ]) {
    assert.equal(await passTotpIfOffered(page, LOGIN.kdp, c), false);
    assert.equal(page.calls.length, 0);
  }
  // A8・もしもは 2FA の設定を持たないので入力しない
  assert.equal(await passTotpIfOffered(fakePage('https://www.a8.net/ap/mfa'), LOGIN.a8, cred), false);
});

test('X: ホームに着けば ok、ログイン画面や追加確認に残れば止める (突破しない)', () => {
  assert.equal(classifyLoginOutcome('x', { url: 'https://x.com/home', hasPassword: false, hasChallenge: false }), 'ok');
  assert.equal(classifyLoginOutcome('x', { url: 'https://x.com/i/flow/login', hasPassword: false, hasChallenge: true }), 'human_required');
  assert.equal(classifyLoginOutcome('x', { url: 'https://x.com/account/access', hasPassword: false, hasChallenge: false }), 'human_required');
  assert.equal(LOGIN.x.bundledChromium, true, 'publish-x と同じ Chromium で開く (Chrome 本体で開くとプロファイルが壊れうる)');
  assert.equal(LOGIN.x.localOnly, true, 'X の state は CI へ渡さない');
});

// ---- note: 描画待ちと「判定できない」(2026-11-16。10-22 に読み込み中の画面で login_failed と判定され、失敗印で 3 週止まった) ----

test('note: 画面の状態を読めない (描画中・遷移中) ときは失敗にせず undetermined', () => {
  const url = LOGIN.note.checkUrl;
  assert.equal(classifyLoginOutcome('note', { url, hasPassword: null, hasChallenge: false }), 'undetermined');
  // 売上管理の URL でも、中身がまだ描かれていなければ通ったとは言えない
  assert.equal(classifyLoginOutcome('note', { url, hasPassword: false, hasChallenge: false, hasReady: false }), 'undetermined');
  assert.equal(classifyLoginOutcome('note', { url, hasPassword: false, hasChallenge: false, hasReady: true }), 'ok');
  // パスワード欄が残っていれば、通らなかったと確認できたので login_failed
  assert.equal(classifyLoginOutcome('note', { url, hasPassword: true, hasChallenge: false, hasReady: true }), 'login_failed');
});

/** キーチェーンの値で再確認を送る流れの偽ブラウザ。signals は pageSignals が返す順、api は売上 API の応答 (続けて違う応答を返すなら配列) */
function noteFlow(root, { signals, api = SALES_OK }) {
  const replies = [].concat(api);
  const queue = [...signals];
  const last = signals.at(-1);
  const page = {
    calls: [],
    goto: async () => {}, url: () => LOGIN.note.checkUrl, waitForTimeout: async () => {},
    waitForLoadState: async () => {}, waitForSelector: async () => {}, screenshot: async () => Buffer.from(''),
    locator: (sel) => ({ first: () => ({ isVisible: async () => sel === LOGIN.note.password, check: async () => {} }) }),
    fill: async (sel) => page.calls.push(['fill', sel]), click: async (sel) => page.calls.push(['click', sel]),
    evaluate: async (fn) => {
      const src = String(fn);
      if (src.includes('current_user')) return true;
      if (src.includes('stats/sales')) { const reply = replies.length > 1 ? replies.shift() : replies[0]; if (reply instanceof Error) throw reply; return reply; }
      if (src.includes('role=alert')) return [];
      return queue.length ? queue.shift() : last;
    },
  };
  const chromiumImpl = { launchPersistentContext: async () => ({
    pages: () => [page], addCookies: async () => {}, close: async () => {},
    storageState: async () => ({ cookies: [{ name: 'fixture', value: 'test', domain: '.note.com', path: '/' }], origins: [] }),
  }) };
  return { page, opts: { root, chromiumImpl, readCredentialImpl: () => ({ user: 'u', password: 'p' }) } };
}

test('noteの通常ログインから売上まで進み、別の口座と追加確認では止まる', () => inRoot(async root => {
  const flow = noteFlow(root, { signals: [{ hasPassword: true, hasChallenge: false } ] });
  const { page } = flow;
  let url = 'https://note.com/login';
  let sends = 0, reads = 0;
  page.url = () => url;
  page.locator = () => ({ first: () => ({ isVisible: async () => true, check: async () => {} }) });
  page.click = async selector => {
    if (selector === 'button[type=submit]') { url = LOGIN.note.checkUrl; sends++; }
  };
  page.waitForURL = async () => {};
  page.evaluate = async fn => String(fn).includes('current_user') ? true : String(fn).includes('stats/sales') ? SALES_OK :
    { hasPassword: url.endsWith('login'), hasReady: true, hasChallenge: false };
  const opts = { ...flow.opts, readCredentialImpl: () => { reads++; return { user: 'example', password: 'fixture' }; } };
  assert.equal((await refresh('note', { ...opts, verifyOnly: true })).status, 'session_expired');
  assert.equal(reads, 0);
  const result = await refresh('note', opts);
  assert.deepEqual([result.status, result.loggedInBy, sends, reads], ['ok', 'credential-store', 1, 1]);
  page.evaluate = async fn => String(fn).includes('current_user') ? false : { hasPassword: true, hasChallenge: false };
  assert.equal((await refresh('note', opts)).status, 'account_mismatch');
  assert.equal((await refresh('note', opts)).status, 'blocked');
  assert.equal(reads, 1);
}));

test('noteの追加確認や不正な遷移先では読む前に停止', async () => {
  for (const [url, challenge] of [['https://note.com/login', true], ['https://example.org/note.com/login', false]]) {
    await inRoot(async root => {
      const flow = noteFlow(root, { signals: [{ hasPassword: true, hasChallenge: challenge }] });
      flow.page.url = () => url;
      const result = await refresh('note', { ...flow.opts, readCredentialImpl: () => assert.fail() });
      assert.equal(result.status, challenge ? 'human_required' : 'account_mismatch');
      assert.equal(flow.page.calls.length, 0);
    });
  }
});

const NEEDS_CONFIRM = { hasPassword: true, hasChallenge: false, hasReady: true };
const LOADING = { hasPassword: false, hasChallenge: false, hasReady: false };
const CONFIRMED = { hasPassword: false, hasChallenge: false, hasReady: true };

test('note: 再確認の送信後に描画が終わらなければ印を書かず、2 回続いたら印を書いて止める', async () => {
  const root = mkdtempSync(join(tmpdir(), 'stats47-note-undetermined-'));
  const marker = join(root, '.local/authenticated-measurement/note.autologin-failed');
  try {
    const first = noteFlow(root, { signals: [NEEDS_CONFIRM, LOADING] });
    assert.equal((await refresh('note', first.opts)).status, 'undetermined');
    assert.equal(first.page.calls.filter(([k]) => k === 'click').length, 1, 'パスワードの送信は 1 回の実行で 1 回');
    assert.ok(!existsSync(marker), '1 回目は印を書かない (次の実行で試し直す)');
    const second = noteFlow(root, { signals: [NEEDS_CONFIRM, LOADING] });
    assert.equal((await refresh('note', second.opts)).status, 'undetermined');
    assert.ok(existsSync(marker), '2 回続いたら印を書いて自動の試行を止める');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('note: 描画を待って売上管理が出れば ok、連続の数え直しも消える', async () => {
  const root = mkdtempSync(join(tmpdir(), 'stats47-note-ready-'));
  const count = join(root, '.local/authenticated-measurement/note.undetermined-count');
  try {
    await refresh('note', noteFlow(root, { signals: [NEEDS_CONFIRM, LOADING] }).opts);
    assert.ok(existsSync(count));
    // 送信後しばらく描画中 (LOADING) でも、待つうちに売上管理が出れば ok
    const result = await refresh('note', noteFlow(root, { signals: [NEEDS_CONFIRM, LOADING, LOADING, CONFIRMED] }).opts);
    assert.equal(result.status, 'ok');
    assert.equal(result.loggedInBy, 'credential-store');
    assert.ok(!existsSync(count));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('note: 画面は通って見えても売上 API が再確認を求めれば login_failed で印を書く', async () => {
  const root = mkdtempSync(join(tmpdir(), 'stats47-note-api-'));
  try {
    const result = await refresh('note', noteFlow(root, { signals: [NEEDS_CONFIRM, CONFIRMED], api: NEEDS_REAUTH }).opts);
    assert.equal(result.status, 'login_failed');
    assert.ok(existsSync(join(root, '.local/authenticated-measurement/note.autologin-failed')));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

const noteMarked = (root) => existsSync(join(root, '.local/authenticated-measurement/note.autologin-failed'));
const inRoot = async (fn) => { const root = mkdtempSync(join(tmpdir(), 'stats47-note-scope-')); try { await fn(root); } finally { rmSync(root, { recursive: true, force: true }); } };

// 意図: 保存済みのセッションで画面が開くと、売上の権限を確かめずに「入れている」としていた。売上が読めないまま成功になる。
test('note: 最初の画面が通っていても、売上の再確認が要ると分かれば 1 回だけ通す。見るだけの確認では送らない', () => inRoot(async (root) => {
  const only = noteFlow(root, { signals: [CONFIRMED], api: NEEDS_REAUTH });
  assert.equal((await refresh('note', { ...only.opts, verifyOnly: true })).status, 'verification_required');
  assert.equal(only.page.calls.length, 0);
  const flow = noteFlow(root, { signals: [CONFIRMED], api: [NEEDS_REAUTH, SALES_OK] });
  assert.deepEqual([(await refresh('note', flow.opts)).status, flow.page.calls.filter(([k]) => k === 'click').length], ['ok', 1]);
  // まだ切れていなければ、本人の復旧でも聞かない (約 30 分の間に何度も求めない)
  const within = noteFlow(root, { signals: [CONFIRMED] });
  assert.equal((await refresh('note', { ...within.opts, waitHuman: true })).loggedInBy, 'session');
}));

// 意図: 2026-12-18 の金曜の確認で、再確認の画面を開き直した直後 (読み込み中) に欄を探して送らず、「画面の仕様が変わった」と
// 記録して管理画面が本人の対応と出した。欄の描画を待ってから送り、1 回目の「欄が無い」は判定できないとして記録する。
test('note: 開き直した画面はパスワード欄の描画を待って送り、1 回目に欄が出なくても画面の変更とは記録しない', () => inRoot(async (root) => {
  const late = (rendersField) => {
    const flow = noteFlow(root, { signals: [CONFIRMED] });
    let drawn = false;
    flow.page.waitForSelector = async (sel) => { if (sel === LOGIN.note.password && rendersField) drawn = true; };
    flow.page.goto = async () => { drawn = false; };
    flow.page.locator = (sel) => ({ first: () => ({ isVisible: async () => sel === LOGIN.note.password && drawn, check: async () => {} }) });
    const evaluate = flow.page.evaluate;
    flow.page.evaluate = async (fn) => (String(fn).includes('stats/sales')
      ? (flow.page.calls.some(([k]) => k === 'click') ? SALES_OK : NEEDS_REAUTH) : evaluate(fn));
    return flow;
  };
  const drawn = late(true);
  assert.deepEqual([(await refresh('note', drawn.opts)).status, drawn.page.calls.filter(([k]) => k === 'click').length], ['ok', 1]);
  const never = late(false);
  const result = await refresh('note', never.opts);
  assert.deepEqual([result.status, result.cause, result.submitted, noteMarked(root)], ['undetermined', 'undetermined', false, false]);
  const events = readFileSync(join(root, '.local/session-preflight/events.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(events.at(-1).outcome, 'undetermined', '本人の対応を求める ui_changed を 1 回目では記録しない');
  // 2 回続けば印を書き、そのときは画面の変更として止める
  const again = await refresh('note', late(false).opts);
  assert.deepEqual([again.cause, noteMarked(root)], ['ui_changed', true]);
}));

test('note: 通信の失敗・429・5xx・形の違う応答を成功にしない。送らず、印も書かない', () => inRoot(async (root) => {
  const cases = [[new Error('fetch'), 'undetermined'], [{ status: 0, body: null }, 'network_error'], [{ status: 429, body: null }, 'service_outage'], [{ status: 503, body: null }, 'service_outage'],
    [{ status: 401, body: null }, 'session_expired'], [{ status: 403, body: null }, 'permission_denied'], [{ status: 200, body: {} }, 'undetermined'], [{ status: 200, body: null }, 'undetermined']];
  for (const [api, expected] of cases) {
    const flow = noteFlow(root, { signals: [CONFIRMED], api });
    assert.equal((await refresh('note', flow.opts)).status, expected);
    assert.equal(flow.page.calls.length, 0);
  }
  assert.ok(!noteMarked(root));
}));

test('note: パスワードを送った後に応答を読めなければ、通ったとも違うとも決めず、2 回で止める', () => inRoot(async (root) => {
  const down = () => noteFlow(root, { signals: [NEEDS_CONFIRM, CONFIRMED], api: { status: 503, body: null } });
  const first = await refresh('note', down().opts);
  assert.deepEqual([first.status, first.cause, noteMarked(root)], ['undetermined', 'service_outage', false]);
  await refresh('note', down().opts);
  assert.ok(noteMarked(root));
}));

test('note: 応答の形が変わっていたら、本人を 10 分待たせずに止め、印は残す', () => inRoot(async (root) => {
  mkdirSync(join(root, '.local/authenticated-measurement'), { recursive: true });
  writeFileSync(join(root, '.local/authenticated-measurement/note.autologin-failed'), 'x');
  const flow = noteFlow(root, { signals: [NEEDS_CONFIRM, CONFIRMED], api: { status: 200, body: {} } });
  assert.equal((await refresh('note', { ...flow.opts, waitHuman: true })).status, 'ui_changed');
  assert.ok(noteMarked(root));
}));

test('画面の状態を読めなかった (evaluate が失敗した) ときに、ログイン済みとして保存しない', () => {
  // 以前は pageSignals の失敗を hasPassword: true に倒していた。null は「読めない」で、ok にも login_failed にもしない
  assert.equal(classifyLoginOutcome('a8', { url: 'https://media-console.a8.net/home', hasPassword: null, hasChallenge: false }), 'undetermined');
});
