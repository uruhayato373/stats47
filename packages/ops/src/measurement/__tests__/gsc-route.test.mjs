// GSC の確認と取得が同じ経路・同じ判定を使うことのテスト (2026-12-17)。
// 意図: 金曜の確認が ok でも土曜の取得が auth_required になった。確認は素の Chrome + プロファイルの一時コピー、取得は
// cookie を書き出して同梱の Chromium、と経路が別だったため。片方だけが変わって再び食い違うのを止める。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { hostname, tmpdir } from 'node:os';
import { join } from 'node:path';
import { classifyGscPage } from '../gsc-access.mjs';
import { copyNativeProfile, nativeCopyOptions, openNativeCopy } from '../native-copy.mjs';
import { probeGscLogin } from '../gsc-login-probe.mjs';
import { failureCode, SOURCES } from '../sources.mjs';

const REPO = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, REPO), 'utf8');
const PROPERTY = 'sc-domain:stats47.jp';
const HERE = `https://search.google.com/search-console/index?resource_id=${encodeURIComponent(PROPERTY)}`;
const seen = { signedIn: true, propertyVisible: true, denied: false };

function nativeProfile() {
  const root = mkdtempSync(join(tmpdir(), 'stats47-gsc-route-'));
  const profile = join(root, '.local/playwright-google-admin-profile');
  mkdirSync(join(profile, 'Default/Cache'), { recursive: true });
  writeFileSync(join(profile, 'Default/Cookies'), 'cookies');
  writeFileSync(join(profile, 'Default/Cache/data'), 'cache');
  return { root, profile };
}

test('確認・取得・書き出しの配線: gsc は cookie を書き出さず、同じ部品で一時コピーを開く', () => {
  assert.equal(SOURCES.gsc.transport, 'native-copy');
  const context = read('packages/ops/src/google-admin/browser-context.mjs');
  assert.match(context, /openNativeCopy\(profile/);
  assert.doesNotMatch(context, /measurementContext/, '取得だけ別のブラウザに戻さない');
  assert.match(read('packages/ops/src/measurement/gsc-login-probe.mjs'), /nativeCopyOptions\(\)/);
  assert.match(read('packages/ops/src/measurement/gsc-login-probe.mjs'), /classifyGscPage\(/);
  const options = nativeCopyOptions();
  assert.equal(options.channel, 'chrome');
  for (const arg of ['--use-mock-keychain', '--password-store=basic']) assert.ok(options.ignoreDefaultArgs.includes(arg));
  assert.ok(!('args' in options) && !options.ignoreDefaultArgs.includes('--enable-automation'), '自動操作を隠す設定を付けない');
});

// 意図: cookie があること・URL が Search Console であることだけでは、対象プロパティを見られる証拠にならない。
test('URL・プロパティ・画面の印を合わせて分ける', () => {
  const at = (url, signals = seen) => classifyGscPage({ url, property: PROPERTY, signals });
  assert.equal(at(HERE), 'ok');
  assert.equal(at(HERE, null), 'undetermined', '画面を読めなければ ok にしない');
  assert.equal(at(HERE, { signedIn: false, propertyVisible: false, denied: false }), 'undetermined');
  assert.equal(at(HERE, { ...seen, denied: true }), 'permission_denied');
  assert.equal(at('https://search.google.com/search-console/not-verified?original_resource_id=x'), 'permission_denied');
  assert.equal(at('https://search.google.com/search-console?resource_id=sc-domain%3Aother.example'), 'account_mismatch');
  assert.equal(at('https://search.google.com/search-console/welcome'), 'account_mismatch');
  assert.equal(at('https://search.google.com/search-console/about'), 'auth_required');
  assert.equal(at('https://accounts.google.com/v3/signin/challenge/totp'), 'human_2fa');
  assert.equal(at('https://accounts.google.com/v3/signin/challenge/pwd'), 'auth_required');
});

test('一時コピーはキャッシュとロックを写さず、閉じるとき・起動の失敗のときに消す。元は変えない', async () => {
  const { root, profile } = nativeProfile();
  const opened = [];
  const launch = (close) => ({ launchPersistentContext: async (dir) => { opened.push(dir); assert.ok(existsSync(join(dir, 'Default/Cookies'))); assert.ok(!existsSync(join(dir, 'Default/Cache'))); return { close }; } });
  try {
    const context = await openNativeCopy(profile, { chromiumImpl: launch(async () => {}) });
    assert.notEqual(opened[0], profile);
    await context.close();
    await context.close();
    assert.ok(!existsSync(opened[0]));
    const broken = await openNativeCopy(profile, { chromiumImpl: launch(async () => { throw new Error('close failed'); }) });
    await assert.rejects(broken.close(), /close failed/);
    assert.ok(!existsSync(opened[1]));
    let failedDir;
    await assert.rejects(openNativeCopy(profile, { chromiumImpl: { launchPersistentContext: async (dir) => { failedDir = dir; throw new Error('launch failed'); } } }), /launch failed/);
    assert.ok(!existsSync(failedDir));
    assert.deepEqual(readdirSync(join(profile, 'Default')).sort(), ['Cache', 'Cookies']);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('Chrome が開いたままのプロファイルは写さない。プロファイルが無ければ session_missing', () => {
  const { root, profile } = nativeProfile();
  try {
    symlinkSync(`${hostname()}-4242`, join(profile, 'SingletonLock'));
    assert.throws(() => copyNativeProfile(profile, { isAlive: () => true }), /native_profile_open/);
    assert.throws(() => copyNativeProfile(join(root, 'none')), /session_missing/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('通信の失敗をログイン切れと取り違えない', async () => {
  const { root } = nativeProfile();
  try {
    const probe = (open) => probeGscLogin({ root, open });
    assert.equal((await probe(async () => { throw new Error('page.goto: net::ERR_INTERNET_DISCONNECTED'); })).status, 'network_error');
    assert.equal((await probe(async () => ({ url: HERE, signals: seen }))).status, 'ok');
    assert.equal((await probe(async () => ({ url: HERE, signals: { ...seen, denied: true } }))).status, 'permission_denied');
  } finally { rmSync(root, { recursive: true, force: true }); }
  assert.equal(failureCode('page.goto: net::ERR_NAME_NOT_RESOLVED'), 'network_error');
  assert.equal(failureCode('collector_failed permission_denied'), 'permission_denied');
  assert.equal(failureCode('native_profile_open: close the dedicated Chrome'), 'profile_in_use');
  assert.equal(failureCode('auth_required net::ERR_ABORTED'), 'auth_required', 'ログイン切れの証拠があればそちらを優先する');
});
