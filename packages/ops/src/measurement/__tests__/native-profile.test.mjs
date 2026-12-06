import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assertClosedNativeProfile, clearStaleProfileLock, nativeProfileOpen, profileLockState } from '../native-profile.mjs';
import { classifyLanding, probeGscLogin } from '../gsc-login-probe.mjs';

const HOST = 'test-host.local';
const here = (alive) => ({ host: HOST, isAlive: () => alive });
const hasLock = (dir) => { try { lstatSync(join(dir, 'SingletonLock')); return true; } catch { return false; } };

function profile(lockTarget) {
  const dir = mkdtempSync(join(tmpdir(), 'stats47-native-profile-test-'));
  if (lockTarget) {
    symlinkSync(lockTarget, join(dir, 'SingletonLock'));
    symlinkSync('cookie', join(dir, 'SingletonCookie'));
    symlinkSync('/tmp/socket', join(dir, 'SingletonSocket'));
  }
  return dir;
}

// 意図: 2026-12-05 と 12-06、Chrome が終了してもロックが残り、取得が「開いたまま」と誤って止まった。
// 終了したプロセスのロックだけを片付け、生きている Chrome と判定できないロックには触らない。
test('この端末の、もう居ないプロセスのロックは stale で、片付けると閉じている扱いになる', () => {
  const dir = profile(`${HOST}-4242`);
  try {
    assert.equal(profileLockState(dir, here(false)), 'stale');
    assert.equal(nativeProfileOpen(dir, here(false)), false);
    for (const name of ['SingletonLock', 'SingletonCookie', 'SingletonSocket']) assert.equal(existsSync(join(dir, name)), false, name);
    assert.doesNotThrow(() => assertClosedNativeProfile(dir, here(false)));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('生きているプロセスのロックは live で、消さずに止める (新しい cookie がメモリにしか無いことがある)', () => {
  const dir = profile(`${HOST}-4242`);
  try {
    assert.equal(profileLockState(dir, here(true)), 'live');
    assert.equal(clearStaleProfileLock(dir, here(true)), false);
    assert.throws(() => assertClosedNativeProfile(dir, here(true)), /native_profile_open/);
    assert.ok(hasLock(dir));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('別の端末のロック・symlink でないロック・形の違うロックは unknown で、消さずに止める', () => {
  const other = profile('another-host.local-4242');
  const odd = profile('no-pid-here');
  const file = profile();
  writeFileSync(join(file, 'SingletonLock'), 'locked');
  try {
    for (const dir of [other, odd, file]) {
      assert.equal(profileLockState(dir, here(false)), 'unknown');
      assert.throws(() => assertClosedNativeProfile(dir, here(false)), /native_profile_open/);
      assert.ok(hasLock(dir));
    }
  } finally { for (const dir of [other, odd, file]) rmSync(dir, { recursive: true, force: true }); }
});

test('ロックが無ければ none', () => {
  const dir = profile();
  try { assert.equal(profileLockState(dir, here(true)), 'none'); assert.equal(nativeProfileOpen(dir, here(true)), false); }
  finally { rmSync(dir, { recursive: true, force: true }); }
});

// 意図: cookie の期限は「入れる」の証明にならない。到達した URL で分け、判定できない画面を ok にしない。
test('到達した URL で ok / auth_required / undetermined を分ける', () => {
  assert.equal(classifyLanding('https://search.google.com/search-console'), 'ok');
  assert.equal(classifyLanding('https://accounts.google.com/v3/signin/identifier'), 'auth_required');
  assert.equal(classifyLanding('https://accounts.google.com/signin/v2/challenge/pwd'), 'auth_required');
  assert.equal(classifyLanding('https://search.google.com/search-console/about'), 'auth_required', '未ログインの紹介ページ');
  assert.equal(classifyLanding('about:blank'), 'undetermined');
  assert.equal(classifyLanding(undefined), 'undetermined');
});

function root(lockTarget) {
  const dir = mkdtempSync(join(tmpdir(), 'stats47-gsc-probe-test-'));
  const prof = join(dir, '.local/playwright-google-admin-profile');
  mkdirSync(join(prof, 'Default'), { recursive: true });
  writeFileSync(join(prof, 'Default/Cookies'), 'cookies');
  if (lockTarget) symlinkSync(lockTarget, join(prof, 'SingletonLock'));
  return { dir, prof };
}

test('実ログイン確認は一時コピーを開き、元のプロファイルを開かない。残ったロックは片付けてから確かめる', async () => {
  const { dir, prof } = root(`${HOST}-4242`);
  const opened = [];
  try {
    const result = await probeGscLogin({ root: dir, lockOptions: here(false),
      open: async (copy) => { opened.push(copy); assert.ok(existsSync(join(copy, 'Default/Cookies'))); return 'https://search.google.com/search-console'; } });
    assert.equal(result.status, 'ok');
    assert.equal(result.clearedStaleLock, true);
    assert.equal(result.recover, undefined);
    assert.equal(opened.length, 1);
    assert.notEqual(opened[0], prof);
    assert.equal(existsSync(opened[0]), false, '一時コピーは消す');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('実ログイン確認は、Chrome が開いていれば開かずに profile_open、ログイン画面なら auth_required と復旧コマンドを返す', async () => {
  const open = root(`${HOST}-4242`);
  const loggedOut = root();
  const missing = mkdtempSync(join(tmpdir(), 'stats47-gsc-probe-test-'));
  try {
    const never = async () => { throw new Error('must not open'); };
    assert.equal((await probeGscLogin({ root: open.dir, lockOptions: here(true), open: never })).status, 'profile_open');
    assert.equal((await probeGscLogin({ root: missing, open: never })).status, 'session_missing');
    const out = await probeGscLogin({ root: loggedOut.dir, lockOptions: here(false), open: async () => 'https://accounts.google.com/v3/signin/identifier' });
    assert.equal(out.status, 'auth_required');
    assert.match(out.recover, /cli\.mjs login --wait/);
    const failed = await probeGscLogin({ root: loggedOut.dir, lockOptions: here(false), open: async () => { throw new Error('launch failed\nstack'); } });
    assert.equal(failed.status, 'probe_failed');
    assert.match(failed.reason, /launch failed$/);
  } finally { for (const dir of [open.dir, loggedOut.dir, missing]) rmSync(dir, { recursive: true, force: true }); }
});
