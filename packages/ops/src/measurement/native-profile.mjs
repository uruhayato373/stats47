import { lstatSync, readlinkSync, rmSync } from 'node:fs';
import { hostname } from 'node:os';
import { join } from 'node:path';

/** Chrome がプロファイルに置く排他の印。終了時に消すが、強制終了やクラッシュでは残る */
const SINGLETON_FILES = ['SingletonLock', 'SingletonCookie', 'SingletonSocket'];

function pidAlive(pid) {
  try { process.kill(pid, 0); return true; }
  catch (error) { return error.code !== 'ESRCH'; } // EPERM = 生きているが別ユーザー
}

/**
 * 専用プロファイルの SingletonLock を読んで、Chrome が開いているかを分ける。
 * Chrome はロックを `<ホスト名>-<pid>` を指す symlink として置く。
 *   none    : ロックが無い (閉じている)
 *   live    : この端末の、生きているプロセスのロック (開いている)
 *   stale   : この端末の、もう居ないプロセスのロック (終了したのに残った)
 *   unknown : symlink でない・形が違う・別の端末のロック。開いているものとして扱う (消さない)
 * @returns {'none' | 'live' | 'stale' | 'unknown'}
 */
export function profileLockState(profile, { host = hostname(), isAlive = pidAlive } = {}) {
  const lock = join(profile, 'SingletonLock');
  try { lstatSync(lock); }
  catch (error) { if (error.code === 'ENOENT') return 'none'; throw error; }
  let target;
  try { target = readlinkSync(lock); } catch { return 'unknown'; }
  const match = /^(.+)-(\d+)$/.exec(target);
  if (!match || match[1] !== host) return 'unknown';
  return isAlive(Number(match[2])) ? 'live' : 'stale';
}

/**
 * 終了した Chrome が残したロックだけを消す。生きているプロセス・判定できないロックには触らない。
 * @returns {boolean} 消したら true
 */
export function clearStaleProfileLock(profile, options = {}) {
  if (profileLockState(profile, options) !== 'stale') return false;
  for (const name of SINGLETON_FILES) rmSync(join(profile, name), { force: true });
  return true;
}

/** プロファイルの Chrome が開いているか。終了したプロセスの残したロックは、消してから「閉じている」と答える */
export function nativeProfileOpen(profile, options = {}) {
  clearStaleProfileLock(profile, options);
  return profileLockState(profile, options) !== 'none';
}

/** An open native Chrome may hold new authentication cookies only in memory. */
export function assertClosedNativeProfile(profile, options = {}) {
  if (!nativeProfileOpen(profile, options)) return;
  throw new Error('native_profile_open: close the dedicated Chrome before export; login cookies may not have been saved. The lock belongs to a running process or could not be attributed to this machine.');
}
