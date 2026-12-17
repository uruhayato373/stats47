// 取得 1 回の段ごとの記録と、反映の続き (measurement-collect-local.sh) のテスト。実サービス・本物の GitHub・本物の clone に触れない。
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPending, recordSourceResult, recordStage, runResult } from '../collect-run.mjs';
import { readAuthEvents } from '../auth-events.mjs';

const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const tmp = () => realpathSync(mkdtempSync(join(tmpdir(), 'stats47-run-')));
const EVIDENCE = { sha256: 'a'.repeat(64), bytes: 1 };
const note = (over = {}) => ({ source: 'note', status: 'pass', code: null, evidence: EVIDENCE, quality: { revenueStatus: 'pass' }, ...over });
const finish = (root, runId, over = {}) => { for (const [stage, outcome] of Object.entries({ summarize: 'ok', ledger: 'ok', commit: 'ok', push: 'ok', notice: 'ok', ...over })) if (outcome) recordStage({ root, clone: root, runId, stage, outcome }); };
const withRoot = (fn) => () => { const root = tmp(); try { return fn(root); } finally { rmSync(root, { recursive: true, force: true }); } };

// 意図: 2026-12-18 の見直しで、取得の行だけが ok なら、その後の保存や push が落ちても復旧が成功と出ることが分かった。
test('取得・保管・記録・反映のどれかが欠ければ成功にしない', withRoot((root) => {
  const cases = { a: {}, b: { push: 'failed' }, c: { commit: 'failed', push: null }, d: { summarize: 'failed', commit: null, push: null }, e: { push: null }, f: { ledger: 'failed' } };
  for (const [runId, over] of Object.entries(cases)) { recordSourceResult(root, note(), runId); finish(root, runId, over); }
  const of = (id) => { const r = runResult(readAuthEvents(root), id, ['note']); return [r.ok, r.collected, r.saved, r.published]; };
  assert.deepEqual(of('a'), [true, true, true, true]);
  assert.deepEqual(of('b'), [false, true, true, false]);
  assert.deepEqual(of('c'), [false, true, true, false]);
  assert.deepEqual(of('d'), [false, true, false, false]);
  assert.deepEqual(of('e'), [false, true, true, false], '記録の無い段は成功にしない');
  assert.equal(of('f')[0], false);
  assert.deepEqual(of('無い回'), [false, false, false, false], '別の回の成功を借りない');
}));

test('範囲と保管を分ける: 閲覧数の成功・売上の失敗・R2 の失敗を 1 つの成功にまとめない', withRoot((root) => {
  recordSourceResult(root, note({ quality: { revenueStatus: 'verification_required' } }), '1');
  recordSourceResult(root, note({ evidence: null, status: 'failed', code: 'storage_error', collectionAttempted: true }), '2');
  recordSourceResult(root, { source: 'a8', status: 'failed', code: 'auth_required', evidence: EVIDENCE }, '3');
  recordSourceResult(root, note(), '3');
  for (const id of ['1', '2', '3']) finish(root, id);
  const revenue = runResult(readAuthEvents(root), '1', ['note']);
  assert.deepEqual(revenue.scopes.map((s) => [s.label, s.outcome]), [['閲覧数', 'ok'], ['売上', 'verification_required']]);
  assert.equal(revenue.ok, false);
  assert.match(runResult(readAuthEvents(root), '2', ['note']).problems.join(), /証跡の保管/);
  assert.equal(runResult(readAuthEvents(root), '3', ['note']).ok, true, '対象でない A8 の失敗は、note の成否に混ぜない');
}));

test('Issue の更新だけの失敗は、計測の成功を取り消さない', withRoot((root) => {
  recordSourceResult(root, note(), '1'); finish(root, '1', { notice: 'failed' });
  const r = runResult(readAuthEvents(root), '1', ['note']);
  assert.deepEqual([r.ok, r.noticeFailed], [true, true]);
}));

test('反映が終わるまで目印を残し、壊れた目印も「残っている」と読む', withRoot((root) => {
  const at = (stage, outcome) => { recordStage({ root, clone: root, runId: '7', stage, outcome }); return readPending(root)?.stage ?? null; };
  assert.deepEqual([at('summarize', 'ok'), at('commit', 'ok'), at('push', 'failed'), at('push', 'ok')], ['commit', 'push', 'push', null]);
  mkdirSync(join(root, '.local'), { recursive: true });
  writeFileSync(join(root, '.local/measurement-pending.json'), '{"run');
  assert.equal(readPending(root).stage, 'commit');
}));

/** 本物の台本を、仮の作業フォルダ・仮の clone・仮の GitHub (bare) で回す。gh は偽物に差し替える */
function sandbox() {
  const base = tmp();
  const [project, clone, remote, bin] = ['project', 'clone', 'remote.git', 'bin'].map((d) => join(base, d));
  const git = (cwd, ...args) => execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const put = (file, text) => { mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, text); };
  put(join(bin, 'gh'), '#!/bin/bash\nexit 0\n'); chmodSync(join(bin, 'gh'), 0o755);
  for (const f of ['_common.sh', 'measurement-collect-local.sh']) {
    const text = readFileSync(join(REPO, 'scripts/scheduled', f), 'utf8').replace('export PATH="', `export PATH="${bin}:`).replaceAll('/tmp/authenticated', `${base}/authenticated`).replaceAll('sleep 5', 'sleep 0');
    assert.ok(f !== '_common.sh' || text.includes(`export PATH="${bin}:`), '偽の gh を先に見る');
    put(join(project, 'scripts/scheduled', f), text);
  }
  for (const f of ['collect-run.mjs', 'auth-events.mjs', 'session-states.mjs']) { mkdirSync(join(project, 'packages/ops/src/measurement'), { recursive: true }); cpSync(join(REPO, 'packages/ops/src/measurement', f), join(project, 'packages/ops/src/measurement', f)); }
  execFileSync('git', ['init', '--quiet', '--bare', '-b', 'develop', remote]);
  execFileSync('git', ['clone', '--quiet', remote, clone], { stdio: 'ignore' });
  git(clone, 'checkout', '-q', '-b', 'develop'); git(clone, 'config', 'user.email', 't@example.com'); git(clone, 'config', 'user.name', 't');
  for (const f of ['data/authenticated/latest.json', 'data/authenticated/revenue-history.json', 'data/products/sales-ledger.json', 'package-lock.json']) put(join(clone, f), '{"status":"pass","n":0}\n');
  put(join(clone, '.gitignore'), '.local/\n');
  // 台本が clone の中で呼ぶスクリプトを、台本の本文から拾って偽物に差し替える (置き場が変わっても追従する)
  const called = [...readFileSync(join(REPO, 'scripts/scheduled/measurement-collect-local.sh'), 'utf8').matchAll(/^(?:DERIVED_RC=0\n)?node ([\w./-]+\.mjs)/gm)].map((m) => m[1]);
  const collector = called.find((f) => f.endsWith('/collect-local.mjs'));
  assert.equal(called.length, 3, called.join());
  for (const f of called.filter((f) => f !== collector)) put(join(clone, f), '');
  // 取得の偽物: 記録を書き換え、段の記録を残す。呼ばれた回数を数える
  put(join(clone, collector), `import { appendFileSync, writeFileSync } from 'node:fs';
import { recordStage } from '${join(project, 'packages/ops/src/measurement/collect-run.mjs')}';
const runId = process.env.STATS47_RUN_ID;
appendFileSync('${join(base, 'collected')}', runId + '\\n');
writeFileSync('data/authenticated/latest.json', JSON.stringify({ status: 'pass', n: runId, generatedAt: '2026-12-18T00:00:00Z' }) + '\\n');
for (const stage of ['summarize', 'ledger']) recordStage({ root: '${project}', clone: process.cwd(), runId, stage, outcome: 'ok' });
`);
  git(clone, 'add', '-A'); git(clone, 'commit', '-q', '-m', 'init'); git(clone, 'push', '-q', '-u', 'origin', 'develop');
  mkdirSync(join(clone, '.local'), { recursive: true });
  writeFileSync(join(clone, '.local/measurement-lock-hash'), execFileSync('shasum', [join(clone, 'package-lock.json')], { encoding: 'utf8' }).split(' ')[0]);
  const { STATS47_CLONE_LOCK_HELD: _held, ...clean } = process.env;
  const run = (runId, ...args) => spawnSync('bash', [join(project, 'scripts/scheduled/measurement-collect-local.sh'), ...args], { encoding: 'utf8', env: { ...clean, HOME: base, STATS47_MEASUREMENT_CLONE: clone, STATS47_RUN_ID: runId } });
  const hook = (body) => { const f = join(remote, 'hooks/pre-receive'); if (body) { writeFileSync(f, body); chmodSync(f, 0o755); } else rmSync(f, { force: true }); };
  return { base, project, clone, remote, git, run, hook, collected: () => readFileSync(join(base, 'collected'), 'utf8').trim().split('\n'),
    published: () => JSON.parse(git(remote, 'show', 'develop:data/authenticated/latest.json')).n, clean: () => rmSync(base, { recursive: true, force: true }) };
}

test('台本: push が落ちた回は、取得し直さずに続きから反映できる', () => {
  const s = sandbox();
  try {
    assert.equal(s.run('100').status, 0);
    assert.equal(s.published(), '100');
    s.hook('#!/bin/sh\nexit 1\n');
    assert.equal(s.run('200', 'note').status, 1);
    assert.equal(s.published(), '100');
    assert.equal(readPending(s.clone).stage, 'push');
    // 監査などが clone を戻しても、記録は残っている
    s.git(s.clone, 'reset', '-q', '--hard', 'origin/develop');
    s.hook(null);
    assert.equal(s.run('300', '--resume').status, 0);
    assert.equal(s.published(), '200');
    assert.deepEqual(s.collected(), ['100', '200'], '続きから反映するときは取得しない');
    assert.equal(readPending(s.clone), null);
    assert.equal(runResult(readAuthEvents(s.project), '200', []).published, true);
    assert.equal(s.git(s.clone, 'branch', '--list', 'unpushed/*'), '');
    assert.ok(!existsSync(join(s.clone, '.local/clone.lock')), '終わったら鍵を外す');
  } finally { s.clean(); }
});

test('台本: commit の手前で落ちた記録を、次の取得の前に反映する。後の記録が先に入っていれば上書きしない', () => {
  const s = sandbox();
  try {
    writeFileSync(join(s.clone, 'data/authenticated/latest.json'), '{"status":"pass","n":"half"}\n');
    recordStage({ root: s.project, clone: s.clone, runId: '50', stage: 'summarize', outcome: 'ok' });
    assert.equal(s.run('60', '--resume').status, 0);
    assert.equal(s.published(), 'half');
    s.hook('#!/bin/sh\nexit 1\n'); s.run('70'); s.hook(null);
    s.git(s.clone, 'reset', '-q', '--hard', 'origin/develop');
    writeFileSync(join(s.clone, 'data/authenticated/latest.json'), '{"status":"pass","n":"newer","generatedAt":"2026-12-19T00:00:00Z"}\n');
    s.git(s.clone, 'commit', '-qam', 'newer'); s.git(s.clone, 'push', '-q', 'origin', 'HEAD:develop');
    assert.equal(s.run('80', '--resume').status, 0);
    assert.equal(s.published(), 'newer');
    assert.equal(readPending(s.clone), null);
    assert.match(s.git(s.clone, 'branch', '--list', 'unpushed/*'), /measurement-70/, '反映しなかった記録は branch に残す');
  } finally { s.clean(); }
});

test('台本: 落ちた処理の鍵は引き継ぐ', () => {
  const s = sandbox();
  try {
    mkdirSync(join(s.clone, '.local/clone.lock'));
    // 番号は生きているが、定期実行の台本ではない (再起動の後に同じ番号が付いた形)
    writeFileSync(join(s.clone, '.local/clone.lock/pid'), '1');
    assert.equal(s.run('100').status, 0);
  } finally { s.clean(); }
});

test('台本: 食い違った記録の新旧を確かめられなければ、反映済みとみなさない。その間は一部だけの取り直しも始めない', () => {
  const s = sandbox();
  try {
    s.hook('#!/bin/sh\nexit 1\n'); s.run('70'); s.hook(null);
    s.git(s.clone, 'reset', '-q', '--hard', 'origin/develop');
    writeFileSync(join(s.clone, 'data/authenticated/latest.json'), '{"status":"pass","n":"hand"}\n');
    s.git(s.clone, 'commit', '-qam', 'hand'); s.git(s.clone, 'push', '-q', 'origin', 'HEAD:develop');
    assert.equal(s.run('80', '--resume').status, 1);
    assert.equal(readPending(s.clone).runId, '70');
    assert.equal(s.run('90', 'a8').status, 1);
    assert.deepEqual(s.collected(), ['70'], '取り直さない取得元の記録を失わないよう、始めない');
    assert.equal(s.run('95').status, 0, '全部を取る回は進む');
  } finally { s.clean(); }
});

test('台本: 収益の台帳か明細に書けなければ、そろったことにしない', () => {
  const s = sandbox();
  try {
    writeFileSync(join(s.clone, 'packages/ops/src/metrics/write-revenue-rollup.mjs'), 'process.exit(1);\n'); // 台本が呼ぶ集計
    s.git(s.clone, 'commit', '-qam', 'rollup'); s.git(s.clone, 'push', '-q', 'origin', 'HEAD:develop');
    assert.equal(s.run('100').status, 1);
    assert.equal(s.published(), '100', '取得の記録は反映する');
  } finally { s.clean(); }
});

test('取得を始める前に止まった回は、証跡の保管の失敗に数えない', () => {
  const root = tmp();
  try {
    recordSourceResult(root, { source: 'a8', status: 'failed', code: 'session_missing', evidence: null, collectionAttempted: null }, '1');
    const events = readAuthEvents(root);
    assert.deepEqual(events.map((e) => e.kind), ['collect']);
    const result = runResult(events, '1', ['a8']);
    assert.equal(result.ok, false);
    assert.ok(!result.problems.some((p) => p.includes('保管')));
  } finally { rmSync(root, { recursive: true, force: true }); }
});
