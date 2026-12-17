'use strict';

/** 運用の数字の契約: 消しただけの枚数を実装完了に数えない・復元できない値を 0 にしない・判断の依頼を絞っても総数を隠さない */

const assert = require('node:assert/strict');
const test = require('node:test');

const { parseBacklog } = require('../backlog-lib.cjs');
const { LIMITS, buildFlow, buildStatus, sourceOf } = require('../backlog-kpi.cjs');

const TODAY = '2026-12-16'; // 水曜。直近の終わった 4 週は 11-16〜12-13
const card = (id, tags, tier = '🟡') => ({ id, tags, tier });
const parse = (list) => parseBacklog(['🔴', '🟡', '🟣'].map((tier) => `## ${tier} x\n\n${list.filter((c) => c.tier === tier)
  .map((c) => `### [${c.id}] ${c.id}\nタグ: [UI・UX] ${c.tags}\n\n本文\n`).join('\n')}`).join('\n'));
const FULL = '[種類:改善] [実行:対話] [領域:サイト]';
const done = (className, filed, gate = true) => ({
  class: className, status: 'completed', completedAt: '2026-12-08T03:00:00Z',
  attempts: [{ outcome: 'completed', at: '2026-12-08T03:00:00Z', class: className, filed, gate: gate ? { commands: ['npm test'], pass: true } : null }],
});
const status = (cards, ledgerItems = {}, extra = {}) =>
  buildStatus({ backlogCards: parse(cards), annualCards: [], improvements: [], mustRatios: [], ledgerItems, today: TODAY, ...extra });
const kpiOf = (s, key) => s.kpis.find((k) => k.key === key);

test('実装完了・整理・統合・見送りを別々に数え、消しただけの枚数で比率が良くならない', () => {
  const ledger = {
    'DONE-01': done('impl-small', '2026-12-01'),
    'STALE-01': done('stale', '2026-12-01'),
    'NOPROOF-01': done('impl-small', '2026-12-01', false),
    'MERGED-01': { status: 'merged', attempts: [], resolution: { at: '2026-12-08T00:00:00Z', into: 'X-01', reason: 'x', filed: '2026-12-01' } },
    'DROPPED-01': { status: 'dropped', attempts: [], resolution: { at: '2026-12-08T00:00:00Z', reason: 'x', reopenWhen: 'y', filed: '2026-12-01' } },
  };
  const flow = buildFlow({ backlogCards: [], annualCards: [], ledgerItems: ledger, today: TODAY, weeks: 2 });
  assert.deepEqual(flow.outcomes[0], { week: '2026-W50', delivered: 1, cleanup: 1, merged: 1, dropped: 1, other: 1 });
  assert.equal(flow.weeks[0].closed, 5);
  const s = status([], ledger);
  assert.equal(kpiOf(s, 'filedPerDelivered').value, 5);
  assert.equal(kpiOf(s, 'filedPerDelivered').ok, false);
  assert.equal(kpiOf(s, 'leadTime').value, 7);
});

test('復元できない値は 0 ではなく null にし、理由を付ける', () => {
  const s = status([]);
  for (const key of ['filedPerDelivered', 'mustRate', 'leadTime', 'ownerMinutes', 'effectChecked']) {
    assert.equal(kpiOf(s, key).value, null, key);
    assert.equal(kpiOf(s, key).ok, null, key);
    assert.ok(kpiOf(s, key).note, key);
  }
});

test('起票日の記録が無い完了が多い期間は、起票の比率を未測定にする', () => {
  const ledger = { 'A-01': done('impl-small', '2026-12-01'), 'B-01': done('impl-small', undefined) };
  const ratio = kpiOf(status([], ledger), 'filedPerDelivered');
  assert.equal(ratio.value, null);
  assert.match(ratio.note, /起票日の記録が無い完了 1/);
});

test('判断の依頼は上限まで出し、総数も残す。重大障害は上限なしで全部出す', () => {
  const holds = Array.from({ length: 7 }, (_, i) => card(`HOLD-${i + 10}`, FULL, '🟣'));
  const bugs = Array.from({ length: 12 }, (_, i) => card(`BUG-${i + 10}`, '[種類:不具合] [実行:対話] [領域:サイト]', '🔴'));
  const { now } = status([...holds, ...bugs]);
  assert.equal(now.decisions.shown.length, LIMITS.ownerDecisions);
  assert.equal(now.decisions.total, 7);
  assert.equal(now.critical.length, 12);
});

test('同じキーの二重と 7 日超の未選別、30 日超の割合を数える', () => {
  const s = status([
    card('UI-FIX-A-20261208', `${FULL} [起票:2026-12-08]`),
    card('UI-FIX-A-20261215', `${FULL} [起票:2026-12-15]`),
    card('NEW-01', '[起票:2026-12-10]'),
    card('OLD-01', '[起票:2026-12-01]'),
    card('AGED-01', `${FULL} [起票:2026-11-01]`),
    card('AGED-02', `${FULL} [起票:2026-11-01] [待ち:ログイン]`),
  ]);
  assert.equal(kpiOf(s, 'duplicates').value, 1);
  assert.equal(kpiOf(s, 'unsorted').value, 1);
  assert.equal(kpiOf(s, 'agedRatio').value, 1 / 5);
});

test('週次の達成率は直近 4 週の Must の合計で出す', () => {
  const mustRatios = [{ week: 'W5', done: 2, planned: 3 }, { week: 'W4', done: 3, planned: 3 }, { week: 'W3', done: 1, planned: 2 }, { week: 'W2', done: 2, planned: 2 }, { week: 'W1', done: 0, planned: 9 }];
  assert.equal(kpiOf(status([], {}, { mustRatios }), 'mustRate').value, 0.8);
});

test('起票元は ID の頭か本文の行で見分ける', () => {
  assert.equal(sourceOf('UI-FIX-CAUSE-X-20261215'), 'UI 検査');
  assert.equal(sourceOf('ABC-01', 'a\n- **起票元** Codex のレビュー'), 'Codex のレビュー');
  assert.equal(sourceOf('ABC-01'), 'セッション');
});

test('検出元の指摘の数と完了率を起票元ごとに出し、記録の無い検出を 0 にしない', () => {
  const s = status([card('UI-FIX-A-20261215', FULL), card('NEW-01', FULL)], { 'UI-FIX-B-20261201': done('impl-small', '2026-12-01') },
    { detections: { 'UI 検査': { detected: 40, waiting: 12 }, 'GSC の是正': { detected: 5, waiting: 5 } } });
  const of = (source) => s.sources.find((r) => r.source === source);
  assert.equal(of('UI 検査').detected, 40);
  assert.equal(of('UI 検査').deliveredRate, 0.5);
  assert.equal(of('GSC の是正').deliveredRate, null, '1 枚も載せていない検出元も、検出の数は見える');
  assert.equal(of('セッション').detected, null);
});

test('再発として載ったカードと、判断待ちの経過日数を数える', () => {
  const cards = parse([card('UI-FIX-A-20261215', FULL), card('HOLD-01', `${FULL} [起票:2026-12-06]`, '🟣')]);
  cards.find((c) => c.id === 'UI-FIX-A-20261215').body += '\n- **再発** 2026-12-15 に再検出。';
  const s = buildStatus({ backlogCards: cards, annualCards: [], improvements: [], mustRatios: [], ledgerItems: {}, today: TODAY });
  assert.equal(kpiOf(s, 'recurred').value, 1);
  assert.equal(kpiOf(s, 'decisionAge').value, 10);
  assert.equal(kpiOf(status([]), 'decisionAge').value, null);
});

test('無人の処理は、選べない理由を出し、run の番号の無い記録を実績に数えない', () => {
  const SWEEP = '[種類:不具合] [実行:sweep] [領域:サイト]';
  const skipped = { status: 'open', attempts: [{ outcome: 'skipped', at: '2026-12-05T00:00:00Z', failReason: 'r2-push' }] };
  const ran = { ...done('impl-small', '2026-12-01'), attempts: [{ ...done('impl-small', '2026-12-01').attempts[0], runId: '1' }] };
  const { automation } = status([card('DEAD-01', SWEEP), card('OK-01', SWEEP), card('WAIT-01', `${SWEEP} [待ち:判断]`)], { 'DEAD-01': skipped, 'RAN-01': ran });
  assert.deepEqual(automation.ready.map((c) => c.id), ['OK-01']);
  assert.deepEqual(automation.blocked.map((c) => c.id).sort(), ['DEAD-01', 'WAIT-01']);
  assert.match(automation.blocked.find((c) => c.id === 'DEAD-01').reason, /r2-push/);
  assert.deepEqual([automation.runs, automation.handled, automation.closed], [1, 1, 1]);
});
