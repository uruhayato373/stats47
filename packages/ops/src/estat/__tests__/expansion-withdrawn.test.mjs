import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { addWithdrawn, nextBatch, withdrawnExclusion, withdrawnIds } from '../expansion-tracking.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const CLI = path.join(ROOT, 'packages/ops/src/estat/build-expansion-queue.mjs');
const REAL_QUEUE = path.join(ROOT, 'data/estat/expansion-queue.json');
const REAL = JSON.parse(fs.readFileSync(REAL_QUEUE, 'utf8'));

const run = (queueFile, ...args) => execFileSync('node', [CLI, ...args], {
  cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, EXPANSION_QUEUE_FILE: queueFile, EXPANSION_QUEUE_NOW: '2026-12-18T00:00:00.000Z' },
});

function tempQueue() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'expansion-withdrawn-'));
  const file = path.join(dir, 'queue.json');
  // 実キューの取り下げ台帳には本番の記録が入っているので、空から始めて試験の登録だけを数える
  const real = JSON.parse(fs.readFileSync(REAL_QUEUE, 'utf8'));
  real.withdrawn = [];
  real.excluded = (real.excluded ?? []).filter(x => !x.withdrawnAt);
  fs.writeFileSync(file, JSON.stringify(real));
  return { dir, file, read: () => JSON.parse(fs.readFileSync(file, 'utf8')) };
}

test('取り下げ台帳は key と理由を要求し、同じ id は新しい内容で置き換える', () => {
  assert.throws(() => addWithdrawn([], [{ id: 'a|B', key: '', reason: 'x' }], 't'), /key と理由/);
  assert.throws(() => addWithdrawn([], [{ id: 'a|B', key: 'k', reason: '' }], 't'), /key と理由/);
  assert.throws(() => addWithdrawn([], [{ id: 'bad', key: 'k', reason: 'x' }], 't'), /統計表ID/);
  const first = addWithdrawn([], [{ id: 'a|B', key: 'k1', reason: '重複' }], 't1');
  const second = addWithdrawn(first, [{ id: 'a|B', key: 'k2', reason: '年が違う' }, { id: 'c|D', key: 'k3', reason: '単位' }], 't2');
  assert.deepEqual(second, [{ id: 'a|B', key: 'k2', reason: '年が違う', at: 't2' }, { id: 'c|D', key: 'k3', reason: '単位', at: 't2' }]);
});

test('取り下げ済みで定義に居ない候補は key と理由付きで除外に回り、再生成された (定義に居る) ものは追跡を優先する', () => {
  const ledger = addWithdrawn([], [{ id: 'a|B', key: 'old-key', reason: '重複' }], 't');
  const row = withdrawnExclusion(ledger, 'a|B', '人口', false);
  assert.equal(row.key, 'old-key');
  assert.match(row.reason, /取り下げ済み: 重複/);
  assert.equal(withdrawnExclusion(ledger, 'a|B', '人口', true), null);
  assert.equal(withdrawnExclusion(ledger, 'x|Y', '別', false), null);
});

test('取り下げ済みの候補は、検査を通っていても次バッチに返さない', () => {
  const cand = { id: 'p|A', statsDataId: 'p', status: 'candidate', fine: false, levelGap: false, cityMetricKey: null };
  const audit = { checks: { 'p|A': { year: '2023', issues: [], cityKey: null } }, manifests: { p: '1' } };
  const hashes = new Map([['p', '1']]);
  assert.deepEqual(nextBatch([cand], audit, hashes, 'w'), [cand]);
  const ledger = addWithdrawn([], [{ id: 'p|A', key: 'k', reason: 'r' }], 't');
  assert.deepEqual(nextBatch([cand], audit, hashes, 'w', withdrawnIds(ledger)), []);
});

test('--mark-withdrawn した候補は、作り直しのあとも withdrawn に key と理由付きで残り、キューには戻らない', () => {
  const t = tempQueue();
  try {
    // 指標を足した直後の実キューには、定義済みなのに candidate のままの行がある。先に作り直して本当の候補を選ぶ
    run(t.file);
    const target = t.read().queue.find(e => e.status === 'candidate' && !e.levelGap);
    assert.ok(target, '実キューに candidate が無い');
    run(t.file, '--mark-withdrawn', target.statsDataId, target.cdCat01, 'former-key', '定義から外した');
    let q = t.read();
    assert.deepEqual(q.withdrawn.map(({ id, key, reason }) => ({ id, key, reason })), [{ id: target.id, key: 'former-key', reason: '定義から外した' }]);
    assert.equal(q.queue.some(e => e.id === target.id), false);
    run(t.file); // 作り直し
    q = t.read();
    assert.equal(q.withdrawn.length, 1);
    assert.equal(q.withdrawn[0].key, 'former-key');
    assert.equal(q.withdrawn[0].reason, '定義から外した');
    assert.equal(q.queue.some(e => e.id === target.id), false);
    const row = q.excluded.find(x => x.id === target.id);
    assert.equal(row.key, 'former-key');
    assert.match(row.reason, /取り下げ済み: 定義から外した/);
    assert.equal(q.summary.withdrawn, 1);
    run(t.file); // 2 回目でも同じ (冪等)
    assert.deepEqual(t.read().withdrawn, q.withdrawn);
  } finally { fs.rmSync(t.dir, { recursive: true, force: true }); }
});

test('--mark-withdrawn はファイル指定でまとめて登録でき、key や理由が欠けると台帳を変えずに失敗する', () => {
  const t = tempQueue();
  try {
    const [a, b] = t.read().queue.filter(e => e.status === 'candidate' && !e.levelGap);
    const batch = path.join(t.dir, 'batch.json');
    fs.writeFileSync(batch, JSON.stringify([
      { statsDataId: a.statsDataId, cdCat01: a.cdCat01, key: 'ka', reason: 'ra' },
      { id: b.id, key: 'kb', reason: 'rb' },
    ]));
    run(t.file, '--mark-withdrawn', batch);
    assert.deepEqual(t.read().withdrawn.map(w => [w.id, w.key]), [[a.id, 'ka'], [b.id, 'kb']]);
    const before = fs.readFileSync(t.file, 'utf8');
    assert.throws(() => run(t.file, '--mark-withdrawn', 'x', 'Y', 'k'), /key と理由/);
    assert.equal(fs.readFileSync(t.file, 'utf8'), before);
  } finally { fs.rmSync(t.dir, { recursive: true, force: true }); }
});

test('--mark-generated の既存の動き (generated・key・gsc 初期化・trackedSince 削除) は変わらない', () => {
  const t = tempQueue();
  try {
    const target = t.read().queue.find(e => e.status === 'candidate' && !e.levelGap);
    run(t.file, '--mark-generated', target.statsDataId, target.cdCat01, 'new-key');
    const e = t.read().queue.find(x => x.id === target.id);
    assert.equal(e.status, 'generated');
    assert.equal(e.key, 'new-key');
    assert.equal(e.gsc, null);
    assert.equal('trackedSince' in e, false);
    // 試験用の台帳は空から始めるので、取り下げが増えないことだけを見る
    assert.deepEqual(t.read().withdrawn ?? [], []);
  } finally { fs.rmSync(t.dir, { recursive: true, force: true }); }
});
