'use strict';

/**
 * 枚数の収支の契約。守りたいのは、減った枚数を実装完了に見せないことと、合わない数を正しい数として出さないこと。
 */

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { buildBalance, newCardsByWeek, parseLog, percentile, readHistory } = require('../backlog-balance.cjs');

const { datasetPath } = require('../../../../../config/datasets.mjs');
const BACKLOG = datasetPath('agent.todo-backlog');

const ids = (...list) => Object.fromEntries(list.map((id) => [id, '2026-12-01']));
const commit = (date, { in: added = [], out = [], annualIn = [], annualOut = [] } = {}) => ({
  date, filed: {}, backlog: { in: added, out }, annual: { in: annualIn, out: annualOut },
});
const history = (start, end, commits, annual = {}) => ({
  since: '2026-12-01', start: { backlog: ids(...start), annual: ids(...(annual.start ?? [])) }, end: { backlog: ids(...end), annual: ids(...(annual.end ?? [])) }, commits,
});

test('出たカードを行き先で分け、台帳に記録の無い削除を実装完了に数えない', () => {
  const h = history(['A-01', 'B-01', 'C-01', 'D-01'], ['D-01', 'N-01'], [
    commit('2026-12-10', { in: ['N-01'], out: ['A-01'] }),
    commit('2026-12-11', { out: ['B-01', 'C-01'], annualIn: ['C-01'] }),
  ], { end: ['C-01'] });
  const b = buildBalance(h, '2026-12-08', (id) => (id === 'A-01' ? 'delivered' : 'unrecorded'));
  assert.deepEqual([b.opening, b.entered.new, b.out.delivered, b.out.annual, b.out.unrecorded, b.closing, b.reconciled], [4, 1, 1, 1, 1, 2, true]);
  assert.deepEqual(b.unrecordedIds, ['B-01']);
  assert.equal(b.newPerDelivered, 1);
  assert.deepEqual(b.lead, { n: 1, mean: 9, median: 9, p90: 9 });
});

test('年間計画からの戻りと再び開いたカードを、新規に数えない', () => {
  const h = history(['A-01'], ['A-01', 'Y-01', 'N-01'], [
    commit('2026-12-03', { out: ['A-01'] }),
    commit('2026-12-10', { in: ['A-01', 'Y-01', 'N-01'], annualOut: ['Y-01'] }),
  ], { start: ['Y-01'] });
  assert.deepEqual(buildBalance(h, '2026-12-08', () => 'other').entered, { new: 1, fromAnnual: 1, reopened: 1 });
  assert.deepEqual([...newCardsByWeek(h, () => 'W')], [['W', 1]]);
});

test('履歴の読み落としで合わないときは reconciled を false にし、履歴が足りない期間は null にする', () => {
  const h = history(['A-01'], ['A-01', 'GHOST-01'], [commit('2026-12-10')]);
  assert.equal(buildBalance(h, '2026-12-08', () => 'other').reconciled, false);
  assert.equal(buildBalance(h, '2026-11-01', () => 'other'), null);
  assert.equal(buildBalance(null, '2026-12-08', () => 'other'), null);
});

test('同じコミットで動いただけの見出しは出入りに数えず、日付は JST で読む', () => {
  const log = ['commit 2026-12-09T16:00:00+00:00', `diff --git a/${BACKLOG} b/${BACKLOG}`, '-### [MOVE-01] a', '+### [MOVE-01] a', '+### [NEW-01] b', '+タグ: [種類:改善] [起票:2026-12-09]'].join('\n');
  assert.deepEqual(parseLog(log), [{ date: '2026-12-10', filed: { 'NEW-01': '2026-12-09' }, backlog: { in: ['NEW-01'], out: [] }, annual: { in: [], out: [] } }]);
  assert.equal(percentile([5, 1, 3], 0.5), 3);
  assert.equal(percentile([], 0.5), null);
});

test('実際の git から読み、起点より前の履歴が無ければ null を返す', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'backlog-balance-'));
  try {
    const git = (date, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir, env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, stdio: 'ignore' });
    const write = (list) => {
      fs.mkdirSync(path.dirname(path.join(dir, BACKLOG)), { recursive: true });
      fs.writeFileSync(path.join(dir, BACKLOG), `# b\n\n## 🟡 中\n\n${list.map((id) => `### [${id}] x\nタグ: [種類:改善] [起票:2026-12-01]\n\n完了条件: x\n`).join('\n')}`);
    };
    git('2026-12-01T00:00:00Z', 'init', '-q');
    write(['A-01', 'B-01']);
    git('2026-12-01T00:00:00Z', 'add', '.');
    git('2026-12-01T00:00:00Z', 'commit', '-qm', '1');
    write(['B-01', 'C-01']);
    git('2026-12-10T00:00:00Z', 'commit', '-qam', '2');
    const b = buildBalance(readHistory(dir, '2026-12-05'), '2026-12-05', () => 'delivered');
    assert.deepEqual([b.opening, b.entered.new, b.out.delivered, b.closing, b.reconciled], [2, 1, 1, 2, true]);
    assert.equal(readHistory(dir, '2026-11-01'), null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
