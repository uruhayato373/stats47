/**
 * native-copy.mjs — 素の Chrome でログインした専用プロファイルを、一時コピーで開く唯一の入口。
 *
 * GSC の実ログイン確認 (gsc-login-probe.mjs)・ログイン後の確認 (google-admin/cli.mjs login)・土曜の取得
 * (export-coverage-playwright.mjs を launchAdminContext 経由で) が、同じコピーの作り方・同じ Chrome・同じ起動の設定を使う。
 * 2026-12-12 までは取得だけが「cookie を storageState に書き出し、同梱の Chromium に読ませる」別の経路で、確認が ok でも
 * 取得が auth_required になった (12-11 の確認は ok、12-12 の取得は失敗。12-05 も cookie は 2028 年まで有効なのに失敗)。
 *
 * 守ること:
 *   - 元のプロファイルは開かない・書き換えない。開いている Chrome があれば写さずに止める (新しい cookie がメモリにしか無いことがある)
 *   - Playwright 既定の --use-mock-keychain / --password-store=basic を外す。付けたまま開くと認証 cookie を復号できずに捨てる
 *     (GOOGLE-ADMIN-PROFILE-WIPE-01)
 *   - 自動操作を隠す起動の設定は付けない。ログイン・入力もしない
 *   - コピーは閉じるときに必ず消す。cookie の値は取り出さない
 */
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assertClosedNativeProfile } from './native-profile.mjs';

/** ロックとキャッシュは写さない */
const COPY_SKIP = /(?:^|\/)(?:Singleton[^/]*|Cache|Code Cache|GPUCache|Crashpad)(?:\/|$)/;

export function nativeCopyOptions({ acceptDownloads = false, headless = true } = {}) {
  return { channel: 'chrome', headless, acceptDownloads, locale: 'ja-JP', timezoneId: 'Asia/Tokyo',
    viewport: { width: 1440, height: 1000 }, ignoreDefaultArgs: ['--password-store=basic', '--use-mock-keychain'] };
}

/** 専用プロファイルの一時コピーを作る。呼び元は remove() を必ず呼ぶ */
export function copyNativeProfile(profile, lockOptions = {}) {
  if (!existsSync(profile)) throw new Error('session_missing');
  assertClosedNativeProfile(profile, lockOptions);
  const dir = mkdtempSync(join(tmpdir(), 'stats47-native-copy-'));
  const remove = () => rmSync(dir, { recursive: true, force: true });
  try { cpSync(profile, dir, { recursive: true, filter: (path) => !COPY_SKIP.test(path) }); }
  catch (error) { remove(); throw error; }
  return { dir, remove };
}

/**
 * 一時コピーを Chrome で開く。context.close() がコピーも消す。
 * @param {string} profile
 * @param {{ acceptDownloads?: boolean, headless?: boolean, chromiumImpl?: any, lockOptions?: object }} [options] chromiumImpl・lockOptions はテスト用
 */
export async function openNativeCopy(profile, { acceptDownloads = false, headless = true, chromiumImpl = null, lockOptions = {} } = {}) {
  const chromium = chromiumImpl ?? (await import('playwright')).chromium;
  const copy = copyNativeProfile(profile, lockOptions);
  let context;
  try { context = await chromium.launchPersistentContext(copy.dir, nativeCopyOptions({ acceptDownloads, headless })); }
  catch (error) { copy.remove(); throw error; }
  const close = context.close.bind(context);
  let closed = false;
  context.close = async () => {
    if (closed) return;
    closed = true;
    try { await close(); } finally { copy.remove(); }
  };
  return context;
}
