'use strict';

/**
 * ファイルの「読む → 変える → 書く」を 1 プロセスずつに絞り、書きかけを他の読み手に見せない部品。
 * バックログの台帳 (backlog.md) と実行台帳 (ledger.json) の書き手が共有する。
 */

const fs = require('node:fs');
const path = require('node:path');

const LOCK_WAIT_MS = 15_000;
/** 落ちたプロセスが残したロックとみなす時間 */
const LOCK_STALE_MS = 30_000;
const LOCK_RETRY_MS = 25;

/**
 * target に対するロックを取って fn を実行する。落ちたプロセスの残したロックは LOCK_STALE_MS で捨てる。
 * @template T
 * @param {string} target ロックの対象 (ロックは `<target>.lock`)
 * @param {() => T} fn
 * @returns {T}
 */
function withFileLock(target, fn) {
  const lockPath = `${target}.lock`;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const deadline = Date.now() + LOCK_WAIT_MS;
  const sleeper = new Int32Array(new SharedArrayBuffer(4));
  for (;;) {
    try {
      fs.closeSync(fs.openSync(lockPath, 'wx'));
      break;
    } catch (error) {
      // Windows は、他のプロセスが外している最中のロックを開くと EEXIST でなく EPERM を返す。上限まで待つ
      if (process.platform === 'win32' && error.code === 'EPERM' && Date.now() <= deadline) {
        Atomics.wait(sleeper, 0, 0, LOCK_RETRY_MS);
        continue;
      }
      if (error.code !== 'EEXIST') throw error;
      let ageMs = 0;
      try {
        ageMs = Date.now() - fs.statSync(lockPath).mtimeMs;
      } catch {
        continue; // 他のプロセスが今ちょうど外した
      }
      if (ageMs > LOCK_STALE_MS) {
        fs.rmSync(lockPath, { force: true });
        continue;
      }
      if (Date.now() > deadline) throw new Error(`ロックを ${LOCK_WAIT_MS}ms 待っても取れない: ${lockPath}`);
      Atomics.wait(sleeper, 0, 0, LOCK_RETRY_MS);
    }
  }
  try {
    return fn();
  } finally {
    fs.rmSync(lockPath, { force: true });
  }
}

/** 同じディレクトリの一時ファイルから rename する (途中で落ちても元のファイルが残る) */
function writeFileAtomic(target, text) {
  const tmp = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, target);
}

module.exports = { withFileLock, writeFileAtomic };
