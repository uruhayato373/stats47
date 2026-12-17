#!/usr/bin/env node
/**
 * gsc-login-probe.mjs — Google (GSC) の専用プロファイルで実際にログインできているかを、取得と同じ経路で確かめる。
 *
 * 毎朝の事前確認 (session-preflight.mjs) は認証 cookie の名前と期限を読むだけなので、期限内でも取得が
 * `auth_required` や `native_profile_open` で止まることがある (2026-12-05。cookie は 2028 年まで有効と出ていた)。
 * ここは取得 (export-coverage-playwright.mjs) と同じ部品 native-copy.mjs で専用プロファイルの一時コピーを開き、
 * ログインしているか・対象のプロパティを見られるかを gsc-access.mjs で分ける。金曜の事前確認 (auth-cli.mjs check) と、
 * `google-admin/cli.mjs login` (入り直しが要るかの判定と、入り直した後の確認) が呼ぶ。
 *
 * 守ること:
 *   - 元のプロファイルを直接開かない (既定の起動で開くと認証 cookie が消える。GOOGLE-ADMIN-PROFILE-WIPE-01)
 *   - ログインしない・入力しない。画面の数字を読まない (URL と、ログイン済みの印・プロパティ名の有無だけを見る)
 *   - 終了した Chrome の残したロックだけを片付ける。開いている Chrome は止めない
 *
 * Usage: gsc-login-probe.mjs [--notify] [--root PATH]
 *   終了コード: 0 = ログインできている / 1 = 入り直しか確認が要る
 */
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GSC_PROPERTY } from '../../../types/mirror/site-config.cjs';
import { classifyGscPage, classifyLanding, readGscSignals } from './gsc-access.mjs';
import { copyNativeProfile, nativeCopyOptions } from './native-copy.mjs';
import { clearStaleProfileLock, profileLockState } from './native-profile.mjs';

export { classifyLanding };

export const GSC_PROFILE = '.local/playwright-google-admin-profile';
const CHECK_URL = `https://search.google.com/search-console?resource_id=${encodeURIComponent(GSC_PROPERTY)}`;
/** GSC の入り直し。refresh-session.mjs は gsc を扱わない (Google は自動操作のブラウザでのログインを受け付けない) */
export const GSC_LOGIN_COMMAND = 'node .claude/scripts/google-admin/cli.mjs login --wait';


const REASONS = {
  ok: 'Search Console の対象プロパティを開けた',
  auth_required: 'Google のログイン画面へ飛ばされた。入り直しが要る',
  human_2fa: 'Google が 2 段階認証などの本人確認を求めている',
  permission_denied: 'ログインはできているが、対象プロパティを見る権限がない',
  account_mismatch: '対象と違うプロパティが開いた。別のアカウントの可能性がある',
  network_error: '通信に失敗した。ログインが切れた証拠ではない',
  profile_open: '専用プロファイルの Chrome が開いたまま。Cmd+Q で終了する',
  session_missing: '専用プロファイルが無い。ログインが要る',
  undetermined: '開いた画面を判定できなかった',
  probe_failed: 'ブラウザを起動できなかった',
};

/**
 * @typedef {{ source: 'gsc', status: string, reason: string, clearedStaleLock: boolean, recover?: string }} GscProbeResult
 * @param {{ root: string, open?: (profileCopy: string, url: string) => Promise<string | { url: string, signals: any }>, lockOptions?: { host?: string, isAlive?: (pid: number) => boolean } }} options
 *   open は一時コピーを開いて到達した URL と画面の印を返す (テストで差し替える)。lockOptions はロックの判定の差し替え (テスト用)
 * @returns {Promise<GscProbeResult>}
 */
export async function probeGscLogin({ root, open = openHeadless, lockOptions = {} }) {
  const profile = join(root, GSC_PROFILE);
  /** @type {(status: keyof typeof REASONS, extra?: { clearedStaleLock?: boolean, reason?: string }) => GscProbeResult} */
  const result = (status, extra = {}) => ({ source: 'gsc', status, reason: REASONS[status], clearedStaleLock: false,
    ...(status === 'ok' ? {} : { recover: `cd ~/stats47 && ${GSC_LOGIN_COMMAND}` }), ...extra });
  if (!existsSync(profile)) return result('session_missing');
  const clearedStaleLock = clearStaleProfileLock(profile, lockOptions);
  if (profileLockState(profile, lockOptions) !== 'none') return result('profile_open', { clearedStaleLock });
  const copy = copyNativeProfile(profile, lockOptions);
  try {
    const opened = await open(copy.dir, CHECK_URL);
    const status = typeof opened === 'string' ? classifyLanding(opened) : classifyGscPage({ ...opened, property: GSC_PROPERTY });
    return result(status, { clearedStaleLock });
  } catch (error) {
    const message = String(error.message ?? error).split('\n')[0];
    const status = /net::ERR_|ENOTFOUND|ECONN|Timeout/.test(message) ? 'network_error' : 'probe_failed';
    return result(status, { clearedStaleLock, reason: `${REASONS[status]}: ${message}` });
  } finally {
    copy.remove();
  }
}

async function openHeadless(profileCopy, url) {
  const { chromium } = await import('playwright');
  const context = await chromium.launchPersistentContext(profileCopy, nativeCopyOptions());
  try {
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    return { url: page.url(), signals: await readGscSignals(page, GSC_PROPERTY) };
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
