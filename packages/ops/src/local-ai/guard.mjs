// ローカル AI (Ollama) を使う重い処理を、同じ Mac で同時に 1 本だけ動かすための番人。
// 1) 共通ロック (mkdir) を取れるまで待つ 2) 空きメモリが閾値以上になるまで待つ 3) 子コマンドを実行して、終わったらロックを返す。
// 空きメモリの閾値の既定値は config/local-resources.json の memoryWarnGiB と同じ 3GiB。
import { spawn } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const EXIT_WAIT_TIMEOUT = 75; // sysexits の EX_TEMPFAIL: 待ち時間内に実行できなかった

// vm_stat の出力から「すぐ使える」メモリ (free + inactive + speculative) を GiB で返す。読めなければ null。
export function parseAvailableGiB(vmStat) {
  const page = Number(/page size of (\d+) bytes/.exec(vmStat)?.[1]);
  const pages = (label) => Number(new RegExp(`Pages ${label}:\\s+(\\d+)`).exec(vmStat)?.[1]);
  const [free, inactive, speculative] = [pages('free'), pages('inactive'), pages('speculative')];
  if (![page, free, inactive, speculative].every(Number.isFinite)) return null;
  return ((free + inactive + speculative) * page) / 1024 ** 3;
}

export function readAvailableGiB() {
  if (process.platform !== 'darwin') return null;
  return parseAvailableGiB(execFileSync('vm_stat', { encoding: 'utf8' }));
}

const isAlive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
};

// mkdir は原子的なので、成功した 1 本だけがロックを持つ。持ち主が死んでいたら奪う。
export function tryAcquire(lockDir, pid = process.pid) {
  try {
    mkdirSync(lockDir);
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    let owner = NaN;
    try {
      owner = Number(readFileSync(join(lockDir, 'pid'), 'utf8'));
    } catch {
      // pid ファイルがまだ無い = 取得の直後。持ち主は生きているとみなす
      return false;
    }
    if (isAlive(owner)) return false;
    rmSync(lockDir, { recursive: true, force: true });
    return tryAcquire(lockDir, pid);
  }
  writeFileSync(join(lockDir, 'pid'), String(pid));
  return true;
}

export const release = (lockDir) => rmSync(lockDir, { recursive: true, force: true });

// 条件が満たされるまで待つ。timeoutSec 内に満たされなければ false。
export async function waitFor(check, { timeoutSec, pollSec = 5, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = Date.now }) {
  const deadline = now() + timeoutSec * 1000;
  for (;;) {
    if (check()) return true;
    if (now() >= deadline) return false;
    await sleep(pollSec * 1000);
  }
}

export async function runGuarded(command, { minGiB = 3, timeoutSec = 3600, lockDir = join(tmpdir(), 'stats47-local-ai.lock'), log = console.error } = {}) {
  if (!(await waitFor(() => tryAcquire(lockDir), { timeoutSec }))) {
    log(`[local-ai-guard] ロックを ${timeoutSec} 秒待ったが取れなかった (${lockDir})`);
    return EXIT_WAIT_TIMEOUT;
  }
  const cleanup = () => release(lockDir);
  try {
    const memOk = () => {
      const g = readAvailableGiB();
      return g === null || g >= minGiB; // 計測できない環境 (非 macOS) では止めない
    };
    if (!(await waitFor(memOk, { timeoutSec }))) {
      log(`[local-ai-guard] 空きメモリが ${minGiB}GiB に戻らなかった (現在 ${readAvailableGiB()?.toFixed(1)}GiB)`);
      return EXIT_WAIT_TIMEOUT;
    }
    return await new Promise((resolve) => {
      const child = spawn(command[0], command.slice(1), { stdio: 'inherit' });
      const forward = (sig) => () => child.kill(sig);
      process.once('SIGINT', forward('SIGINT'));
      process.once('SIGTERM', forward('SIGTERM'));
      child.on('exit', (code, sig) => resolve(code ?? (sig ? 128 : 1)));
      child.on('error', (e) => {
        log(`[local-ai-guard] 起動失敗: ${e.message}`);
        resolve(127);
      });
    });
  } finally {
    cleanup();
  }
}
