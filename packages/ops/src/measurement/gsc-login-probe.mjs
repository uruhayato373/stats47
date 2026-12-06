#!/usr/bin/env node
/**
 * gsc-login-probe.mjs — Google (GSC) の専用プロファイルで実際にログインできているかを、取得と同じ経路で確かめる。
 *
 * 毎朝の事前確認 (session-preflight.mjs) は認証 cookie の名前と期限を読むだけなので、期限内でも取得が
 * `auth_required` や `native_profile_open` で止まることがある (2026-12-05。cookie は 2028 年まで有効と出ていた)。
 * ここは bootstrap-session.mjs と同じやり方 (専用プロファイルの一時コピーを headless の Chrome で開く) で
 * Search Console を開き、ログイン画面へ飛ばされるかだけを見る。金曜の朝の日次タスクが呼び、だめなら通知するので、
 * 土曜の無人の取得の前にオーナーが入り直せる。
 *
 * 守ること:
 *   - 元のプロファイルを直接開かない (既定の起動で開くと認証 cookie が消える。GOOGLE-ADMIN-PROFILE-WIPE-01)
 *   - ログインしない・入力しない。画面の数字を読まない (到達した URL だけを見る)
 *   - 終了した Chrome の残したロックだけを片付ける。開いている Chrome は止めない
 *
 * Usage: gsc-login-probe.mjs [--notify] [--root PATH]
 *   終了コード: 0 = ログインできている / 1 = 入り直しか確認が要る
 */
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clearStaleProfileLock, profileLockState } from './native-profile.mjs';

const PROFILE = '.local/playwright-google-admin-profile';
const CHECK_URL = 'https://search.google.com/search-console?resource_id=sc-domain%3Astats47.jp';
const LOGIN_COMMAND = 'cd ~/stats47 && node .claude/scripts/google-admin/cli.mjs login --wait';
/** bootstrap-session.mjs の一時コピーと同じ除外 (ロックとキャッシュを写さない) */
const COPY_SKIP = /(?:^|\/)(?:Singleton[^/]*|Cache|Code Cache|GPUCache|Crashpad)(?:\/|$)/;

/**
 * 到達した URL から分ける。Search Console に居れば ok、Google のログイン・確認の画面なら auth_required。
 * 未ログインで開くと紹介ページ `/search-console/about` に着く (2026-12-06 に一時コピーで確認) ので、これも auth_required。
 */
export function classifyLanding(url) {
  const text = String(url ?? '');
  if (/accounts\.google\.com|ServiceLogin|signin\/v2|challenge\//.test(text)) return 'auth_required';
  if (/^https:\/\/search\.google\.com\/search-console\/about/.test(text)) return 'auth_required';
  if (/^https:\/\/search\.google\.com\/search-console/.test(text)) return 'ok';
  return 'undetermined';
}

const REASONS = {
  ok: 'Search Console を開けた',
  auth_required: 'Google のログイン画面へ飛ばされた。入り直しが要る',
  profile_open: '専用プロファイルの Chrome が開いたまま。Cmd+Q で終了する',
  session_missing: '専用プロファイルが無い。ログインが要る',
  undetermined: '開いた画面を判定できなかった',
  probe_failed: 'ブラウザを起動できなかった',
};

/**
 * @typedef {{ source: 'gsc', status: string, reason: string, clearedStaleLock: boolean, recover?: string }} GscProbeResult
 * @param {{ root: string, open?: (profileCopy: string, url: string) => Promise<string>, lockOptions?: { host?: string, isAlive?: (pid: number) => boolean } }} options
 *   open は一時コピーを開いて到達した URL を返す (テストで差し替える)。lockOptions はロックの判定の差し替え (テスト用)
 * @returns {Promise<GscProbeResult>}
 */
export async function probeGscLogin({ root, open = openHeadless, lockOptions = {} }) {
  const profile = join(root, PROFILE);
  /** @type {(status: keyof typeof REASONS, extra?: { clearedStaleLock?: boolean, reason?: string }) => GscProbeResult} */
  const result = (status, extra = {}) => ({ source: 'gsc', status, reason: REASONS[status], clearedStaleLock: false,
    ...(status === 'ok' ? {} : { recover: LOGIN_COMMAND }), ...extra });
  if (!existsSync(profile)) return result('session_missing');
  const clearedStaleLock = clearStaleProfileLock(profile, lockOptions);
  if (profileLockState(profile, lockOptions) !== 'none') return result('profile_open', { clearedStaleLock });
  const copy = mkdtempSync(join(tmpdir(), 'stats47-gsc-probe-'));
  try {
    cpSync(profile, copy, { recursive: true, filter: (path) => !COPY_SKIP.test(path) });
    return result(classifyLanding(await open(copy, CHECK_URL)), { clearedStaleLock });
  } catch (error) {
    return result('probe_failed', { clearedStaleLock, reason: `${REASONS.probe_failed}: ${String(error.message ?? error).split('\n')[0]}` });
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
}

async function openHeadless(profileCopy, url) {
  const { chromium } = await import('playwright');
  const context = await chromium.launchPersistentContext(profileCopy, {
    channel: 'chrome', headless: true, ignoreDefaultArgs: ['--password-store=basic', '--use-mock-keychain'],
  });
  try {
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    return page.url().split('?')[0];
  } finally {
    await context.close().catch(() => {});
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const rootAt = args.indexOf('--root');
  const root = resolve(rootAt < 0 ? fileURLToPath(new URL('../../../..', import.meta.url)) : args[rootAt + 1]);
  const outcome = await probeGscLogin({ root });
  console.log(JSON.stringify(outcome));
  if (outcome.status !== 'ok') {
    if (args.includes('--notify')) {
      const { notify } = await import('./refresh-session.mjs');
      notify(`Google (GSC) のログインを確かめられません: ${outcome.reason}。${outcome.recover}`);
    }
    process.exit(1);
  }
}
