import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { EXIT_WAIT_TIMEOUT, parseAvailableGiB, release, runGuarded, tryAcquire, waitFor } from '../guard.mjs';

const VM = `Mach Virtual Memory Statistics: (page size of 16384 bytes)
Pages free:                                     10000.
Pages active:                                  92227.
Pages inactive:                                 50000.
Pages speculative:                              4000.`;

test('vm_stat の free + inactive + speculative をページサイズで GiB に換算する', () => {
  const gib = parseAvailableGiB(VM);
  assert.equal(gib, (64000 * 16384) / 1024 ** 3);
});

test('vm_stat が読めない文字列なら null を返し、実行を止めない前提にする', () => {
  assert.equal(parseAvailableGiB('unexpected'), null);
});

test('ロックを持つ生きたプロセスがいる間は取れず、解放すると取れる', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'guard-')), 'lock');
  assert.equal(tryAcquire(dir), true);
  assert.equal(tryAcquire(dir), false);
  release(dir);
  assert.equal(tryAcquire(dir), true);
  release(dir);
});

test('持ち主のプロセスが死んでいるロックは奪い取る', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'guard-')), 'lock');
  mkdirSync(dir);
  writeFileSync(join(dir, 'pid'), '2147483646'); // 存在しない pid
  assert.equal(tryAcquire(dir), true);
  release(dir);
});

test('待ち時間内に条件が満たされなければ false を返す', async () => {
  let t = 0;
  const ok = await waitFor(() => false, { timeoutSec: 10, pollSec: 5, sleep: async () => { t += 5000; }, now: () => t });
  assert.equal(ok, false);
});

test('ロックが取れないまま待ち時間を過ぎると、子コマンドを実行せず 75 を返す', async () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'guard-')), 'lock');
  assert.equal(tryAcquire(dir), true); // この test プロセス自身が持ち主 (生きている)
  const code = await runGuarded([process.execPath, '-e', 'process.exit(0)'], { lockDir: dir, timeoutSec: 0, log: () => {} });
  assert.equal(code, EXIT_WAIT_TIMEOUT);
  release(dir);
});

test('取れたロックは子コマンドの終了コードを返したあとに解放される', async () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'guard-')), 'lock');
  const code = await runGuarded([process.execPath, '-e', 'process.exit(3)'], { lockDir: dir, minGiB: 0, log: () => {} });
  assert.equal(code, 3);
  assert.equal(tryAcquire(dir), true);
  release(dir);
});
