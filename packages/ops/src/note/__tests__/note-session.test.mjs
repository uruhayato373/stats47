// note の専用プロファイルが、refresh-session.mjs の保存済みセッションを取り込む決まりを確かめる。
// 実物の state・キーチェーン・ブラウザ・note.com には触れない (作り物の fixture と偽の context だけ)。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PROFILE, STATE_PATH, REFRESH_COMMAND, assertAccount, cookiesToRestore, launchContext, launchVerifiedContext, readSavedCookies, restoreSavedSession,
} from '../lib/note-session.mjs';

const FIXTURE = fileURLToPath(new URL('./fixtures/note-saved-state.fixture.json', import.meta.url));
const NOW = 1_800_000_000; // 2027-01-15。fixture の期限は 2000 年 (切れ)・2033 年・2100 年
const names = (cookies) => cookies.map((c) => c.name).sort();

function fakeContext(profileCookies = []) {
  const added = [];
  return { added, cookies: async () => profileCookies, addCookies: async (cookies) => { added.push(...cookies); } };
}

test('the saved state is the one refresh-session.mjs writes, beside the dedicated profile', () => {
  assert.match(STATE_PATH, /\.local[\\/]playwright-note-state\.json$/);
  assert.match(PROFILE, /\.local[\\/]playwright-note-profile$/);
  const refresher = readFileSync(new URL('../../measurement/refresh-session.mjs', import.meta.url), 'utf8');
  assert.match(refresher, /`playwright-\$\{source\}-profile`/);
  assert.match(refresher, /`playwright-\$\{source\}-state\.json`/);
});

test('only note.com cookies are read from the saved state; a missing or broken file yields none', (t) => {
  assert.deepEqual(names(readSavedCookies(FIXTURE)),
    ['_note_session_v5', 'fixture_expired', 'fixture_older', 'fixture_renewed', 'fixture_session_only']);
  const dir = mkdtempSync(join(tmpdir(), 'note-session-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.deepEqual(readSavedCookies(join(dir, 'absent.json')), []);
  const warned = t.mock.method(console, 'error', () => {});
  writeFileSync(join(dir, 'broken.json'), '{not json');
  assert.deepEqual(readSavedCookies(join(dir, 'broken.json')), []);
  // note の Cookie が 1 つも無い state は「セッションなし」(scopedState の session_missing)
  writeFileSync(join(dir, 'other-site.json'), JSON.stringify({ cookies: [{ name: 'x', value: 'y', domain: '.google.com', path: '/', expires: 4102444800 }], origins: [] }));
  assert.deepEqual(readSavedCookies(join(dir, 'other-site.json')), []);
  assert.equal(warned.mock.callCount(), 2);
});

test('an empty profile receives every unexpired saved cookie', () => {
  const restored = cookiesToRestore([], readSavedCookies(FIXTURE), NOW);
  assert.deepEqual(names(restored), ['_note_session_v5', 'fixture_older', 'fixture_renewed', 'fixture_session_only']);
});

test('a newer login in the profile is never overwritten by an older saved cookie', () => {
  const saved = readSavedCookies(FIXTURE);
  const profile = [
    // プロファイルのほうが新しい (期限が遅い): 触らない
    { name: 'fixture_older', value: 'profile-newer', domain: '.note.com', path: '/', expires: 2100000000 },
    // 同じ期限: 触らない
    { name: '_note_session_v5', value: 'profile-same', domain: '.note.com', path: '/', expires: 4102444800 },
    // プロファイル側が期限切れ: 保存済みを足す
    { name: 'fixture_renewed', value: 'profile-expired', domain: '.note.com', path: '/', expires: NOW - 1 },
    // どちらもセッション Cookie で比べられない: 触らない
    { name: 'fixture_session_only', value: 'profile-session', domain: 'editor.note.com', path: '/', expires: -1 },
  ];
  assert.deepEqual(names(cookiesToRestore(profile, saved, NOW)), ['fixture_renewed']);
  // 保存済みのほうが期限が遅ければ、そちらを新しいとみなして足す
  const stale = [{ name: '_note_session_v5', value: 'profile-stale', domain: '.note.com', path: '/', expires: NOW + 60 }];
  assert.ok(names(cookiesToRestore(stale, saved, NOW)).includes('_note_session_v5'));
  // 別の path の Cookie は別物として扱う
  const otherPath = [{ name: '_note_session_v5', value: 'x', domain: '.note.com', path: '/api', expires: 4102444800 }];
  assert.ok(names(cookiesToRestore(otherPath, saved, NOW)).includes('_note_session_v5'));
});

test('restoring adds only the missing cookies and survives a context that rejects them', async (t) => {
  const context = fakeContext([{ name: '_note_session_v5', value: 'profile', domain: '.note.com', path: '/', expires: 4102444800 }]);
  assert.equal(await restoreSavedSession(context, FIXTURE), 3);
  assert.deepEqual(names(context.added), ['fixture_older', 'fixture_renewed', 'fixture_session_only']);
  assert.ok(context.added.every((c) => !/google/.test(c.domain)));

  const untouched = fakeContext();
  assert.equal(await restoreSavedSession(untouched, join(tmpdir(), 'note-session-absent-state.json')), 0);
  assert.deepEqual(untouched.added, []);

  t.mock.method(console, 'error', () => {});
  const rejecting = { cookies: async () => [], addCookies: async () => { throw new Error('addCookies rejected'); } };
  assert.equal(await restoreSavedSession(rejecting, FIXTURE), 0);
});

test('launchContext opens the dedicated profile and injects the saved session before returning', async () => {
  const context = fakeContext();
  const launches = [];
  const chromiumImpl = { launchPersistentContext: async (profile, options) => { launches.push({ profile, options }); return context; } };
  const returned = await launchContext({ statePath: FIXTURE, chromiumImpl, extraArgs: ['--remote-debugging-port=9333'] });
  assert.equal(returned, context);
  assert.equal(launches.length, 1);
  assert.equal(launches[0].profile, PROFILE);
  assert.equal(launches[0].options.channel, 'chrome');
  assert.ok(launches[0].options.args.includes('--remote-debugging-port=9333'));
  assert.ok(names(context.added).includes('_note_session_v5'));

  // Chrome 本体が無い環境は同梱の Chromium へ落ちる。その場合も保存済みセッションを足す
  const fallback = fakeContext();
  let attempts = 0;
  const flaky = { launchPersistentContext: async (_profile, options) => {
    attempts += 1;
    if (options.channel) throw new Error('chrome channel unavailable');
    return fallback;
  } };
  await launchContext({ statePath: FIXTURE, chromiumImpl: flaky });
  assert.equal(attempts, 2);
  assert.ok(names(fallback.added).includes('_note_session_v5'));
});

test('launchVerifiedContext returns only an stats47 session and closes the browser when the account check fails', async () => {
  const fake = (urlname) => {
    const context = { ...fakeContext(), closed: 0, pages: () => [], request: { get: async () => ({ json: async () => ({ data: urlname ? { urlname } : null }) }) },
      newPage: async () => ({ goto: async () => {}, evaluate: async () => null, close: async () => {} }), close: async () => { context.closed += 1; } };
    return context;
  };
  const open = (context) => launchVerifiedContext({ statePath: FIXTURE, chromiumImpl: { launchPersistentContext: async () => context } });

  const owner = fake('stats47');
  assert.equal(await open(owner), owner);
  assert.equal(owner.closed, 0);

  const other = fake('dobokunote');
  await assert.rejects(open(other), /別アカウント: dobokunote/);
  assert.equal(other.closed, 1);

  const loggedOut = fake(null);
  await assert.rejects(open(loggedOut), (error) => error.message.includes(REFRESH_COMMAND));
  assert.equal(loggedOut.closed, 1);
});

test('the dedicated profile is opened in exactly one place', () => {
  const noteScripts = fileURLToPath(new URL('../../../../../.claude/scripts/note/', import.meta.url));
  const offenders = readdirSync(noteScripts, { recursive: true })
    .filter((name) => /\.(mjs|cjs|ts|py|sh)$/.test(name))
    .filter((name) => /launchPersistentContext|storageState|browser_cookie3|Google\/Chrome\/|user-data-dir/.test(readFileSync(join(noteScripts, name), 'utf8')));
  // ログインなしの公開ページの監査 (プロファイルを持たない chromium.launch) は対象外
  assert.deepEqual(offenders, [], 'ログインを持つブラウザは note-session.mjs の launchContext だけ');
  assert.equal(existsSync(join(noteScripts, 'catalog/login-note-playwright.py')), false, '別経路のログインは置かない');
  const restore = readFileSync(join(noteScripts, 'catalog/restore-from-notecom.py'), 'utf8');
  assert.match(restore, /STATE = ROOT \/ "\.local\/playwright-note-state\.json"/);
  assert.ok(restore.includes(`REFRESH_COMMAND = "${REFRESH_COMMAND}"`));
});

test('a logged-out profile stops with the refresh command and no password entry', async () => {
  const loggedOut = { pages: () => [], request: { get: async () => ({ json: async () => ({ data: null }) }) },
    newPage: async () => ({ goto: async () => {}, evaluate: async () => null, close: async () => {} }) };
  await assert.rejects(assertAccount(loggedOut), (error) => {
    assert.match(error.message, /未ログイン/);
    assert.ok(error.message.includes(REFRESH_COMMAND));
    assert.match(error.message, /--wait-human/);
    return true;
  });
  assert.equal(REFRESH_COMMAND, 'node packages/ops/src/measurement/refresh-session.mjs note');
  const source = readFileSync(new URL('../lib/note-session.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /credential-store|readCredential|\.fill\(|input\[type=password\]/);
});
