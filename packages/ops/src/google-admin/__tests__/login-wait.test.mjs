import test from 'node:test';
import assert from 'node:assert/strict';
import { waitForProfileClosed, needsGscLogin } from '../login-wait.mjs';

/** 時計を進める偽の sleep。isOpen は経過時間 (ms) で開閉を決める */
function clock() {
  let t = 0;
  return { now: () => t, sleep: async (ms) => { t += ms; } };
}

test('Chrome が開いて閉じられたら closed (閉じてから確かめるため)', async () => {
  const c = clock();
  const isOpen = () => c.now() >= 4_000 && c.now() < 20_000;
  assert.equal(await waitForProfileClosed('/p', { ...c, isOpen }), 'closed');
  assert.ok(c.now() >= 20_000);
});

test('Chrome が起動しなければ never_opened、閉じられなければ timeout (土曜の取得を止めない)', async () => {
  const a = clock();
  assert.equal(await waitForProfileClosed('/p', { ...a, isOpen: () => false, appearMs: 10_000 }), 'never_opened');
  const b = clock();
  assert.equal(await waitForProfileClosed('/p', { ...b, isOpen: () => true, closeMs: 30_000 }), 'timeout');
});

// 意図: cookie の期限ではなく実際の確認の結果で決める。入り直しても直らない失敗で窓を開いてオーナーを呼ばない
test('ログインの窓を開くのは、入り直しで直る結果のときだけ', () => {
  for (const status of ['auth_required', 'human_2fa', 'account_mismatch', 'session_missing']) assert.equal(needsGscLogin(status), true, status);
  for (const status of ['ok', 'network_error', 'permission_denied', 'profile_open', 'undetermined', 'probe_failed']) assert.equal(needsGscLogin(status), false, status);
});
