/**
 * login-wait — `cli.mjs login --wait` の待ち方と判定。
 *
 * Google のログインは人が通常の Chrome で行う (パスワード・2 段階認証・パスキーを自動化しない。README「実行境界」)。
 * ここは、その Chrome が閉じられるのを待つだけ。閉じたあとの確認は measurement/gsc-login-probe.mjs が取得と同じ経路で行う。
 *
 * Chrome は起動中、プロファイルに SingletonLock を置き、終了すると消す。強制終了などで残ったロックは、
 * 指しているプロセスがもう居なければ消して「閉じている」とみなす (判定は measurement/native-profile.mjs)。
 * 新しい認証 cookie は Chrome を閉じるまでディスクに書かれないことがあるので、閉じてから確かめる。
 */
import { nativeProfileOpen } from '../measurement/native-profile.mjs';

export const APPEAR_TIMEOUT_MS = 60_000;
export const CLOSE_TIMEOUT_MS = 600_000;
const POLL_MS = 2_000;

/** 専用プロファイルの Chrome が開いているか (終了したプロセスの残したロックは消してから答える) */
export function profileOpen(profileDir, options = {}) {
  return nativeProfileOpen(profileDir, options);
}

/**
 * Chrome が開いて閉じられるまで待つ。
 * @returns {Promise<'closed' | 'never_opened' | 'timeout'>}
 */
export async function waitForProfileClosed(profileDir, {
  isOpen = (dir) => profileOpen(dir), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = Date.now,
  appearMs = APPEAR_TIMEOUT_MS, closeMs = CLOSE_TIMEOUT_MS,
} = {}) {
  const appearBy = now() + appearMs;
  while (!isOpen(profileDir)) {
    if (now() >= appearBy) return 'never_opened';
    await sleep(POLL_MS);
  }
  const closeBy = now() + closeMs;
  while (isOpen(profileDir)) {
    if (now() >= closeBy) return 'timeout';
    await sleep(POLL_MS);
  }
  return 'closed';
}

/**
 * ログインの窓を開くべき結果か。通信の失敗・権限の不足・Chrome が開いたまま・判定できない画面では開かない
 * (入り直しても直らないか、入り直しが要る証拠が無い)。
 */
export function needsGscLogin(status) {
  return ['auth_required', 'human_2fa', 'account_mismatch', 'session_missing'].includes(status);
}
