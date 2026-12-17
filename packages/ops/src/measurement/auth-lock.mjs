/**
 * auth-lock.mjs — 専用プロファイルのログインを触る処理 (本人の復旧・毎朝の入り直し・金曜の確認・土曜の入り直し) を 1 つずつにする鍵。
 *
 * 同じプロファイルを 2 つのブラウザで開くと、後の方が「使用中」で落ち、本人の対応が要るように見えてしまう。
 * 鍵には番号と起動時刻を書く。落ちた処理の鍵は引き継ぐ。再起動の後に同じ番号が別の処理に付いていても、起動時刻が違えば古い鍵とみなす。
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LOCK = '.local/locks/auth-recover.lock';
/** 鍵を持つ処理が起動した子へ渡す印。子は鍵を取り直さない */
export const LOCK_ENV = 'STATS47_AUTH_LOCK_HELD';

/** 起動時刻。処理が無ければ空、調べられなければ null */
function startedAt(pid) {
  try { return String(execFileSync('ps', ['-o', 'lstart=', '-p', String(pid)], { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' }, stdio: ['ignore', 'pipe', 'ignore'] })).trim(); }
  catch (error) { return error.status === 1 ? '' : null; }
}

const readIn = (dir, name) => { try { return readFileSync(join(dir, name), 'utf8').trim(); } catch { return ''; } };

function holderAlive(dir) {
  const read = (name) => readIn(dir, name);
  const pid = Number(read('pid'));
  // 作った直後で、番号をまだ書いていない鍵を横取りしない
  if (!pid) { try { return Date.now() - statSync(dir).mtimeMs < 10000; } catch { return false; } }
  try { process.kill(pid, 0); } catch (error) { if (error.code === 'ESRCH') return false; }
  const recorded = read('started');
  const now = startedAt(pid);
  return !recorded || now === null || now === recorded;
}

/** 古い鍵を片付ける。2 つの処理が同時に見つけても、相手が作り直した鍵を消さないよう、名前を替えてから中の番号を確かめる */
function removeStale(dir, pid) {
  const aside = `${dir}.stale.${process.pid}`;
  try { renameSync(dir, aside); } catch { return; }
  if (readIn(aside, 'pid') !== pid) { try { renameSync(aside, dir); return; } catch { /* もう別の鍵がある */ } }
  rmSync(aside, { recursive: true, force: true });
}

/** @returns {(() => void) | null} 外す関数。ほかの処理が持っていれば null */
export function acquireAuthLock(root) {
  if (process.env[LOCK_ENV] === '1') return () => {};
  const dir = join(root, LOCK);
  mkdirSync(join(root, '.local/locks'), { recursive: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      mkdirSync(dir);
      writeFileSync(join(dir, 'pid'), String(process.pid));
      writeFileSync(join(dir, 'started'), startedAt(process.pid) ?? '');
      return () => { if (readIn(dir, 'pid') === String(process.pid)) rmSync(dir, { recursive: true, force: true }); };
    } catch (error) { if (error.code !== 'EEXIST') throw error; }
    const pid = readIn(dir, 'pid');
    if (holderAlive(dir)) return null;
    removeStale(dir, pid);
  }
  return null;
}

/** 鍵が空くのを待つ。待っても空かなければ null */
export async function waitForAuthLock(root, waitMs, { pollMs = 5000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  for (let waited = 0; ; waited += pollMs) {
    const release = acquireAuthLock(root);
    if (release || waited >= waitMs) return release;
    await sleep(pollMs);
  }
}
