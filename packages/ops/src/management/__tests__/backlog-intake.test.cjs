'use strict';

/**
 * 起票の選別の契約。守りたいのは 2 つで、向きが逆になる。
 *  - 同じ指摘が何度見つかっても増えない (開いている・統合済み・見送り済み)
 *  - 増やさない仕組みが、本当の再発・重大な障害・別の原因を隠さない
 */

const assert = require('node:assert/strict');
const test = require('node:test');

const { parseBacklog } = require('../backlog-lib.cjs');
const intake = require('../backlog-intake.cjs');

const TODAY = '2026-12-15';
const card = (id, title, body = '完了条件: x', tier = '🟡') => `### [${id}] ${title}\nタグ: [UI・UX] [種類:改善] [実行:対話]\n\n${body}\n`;
const backlog = (...cards) => `# b\n\n## 🔴 高\n\n## 🟡 中\n\n${cards.join('\n')}\n## 🟢 低\n`;
const cardsOf = (...cards) => parseBacklog(backlog(...cards));
const merged = (into, at = '2026-12-01') => ({ status: 'merged', resolution: { at, into, reason: '同じ原因' } });
const dropped = (reopenWhen, at = '2026-12-01') => ({ status: 'dropped', resolution: { at, reason: '効果が薄い', reopenWhen } });
const decide = (draft, cards = [], ledgerItems = {}, extra = {}) =>
  intake.decideIntake({ title: 't', ...draft }, { cards, ledgerItems, today: TODAY, ...extra });

test('開いている ID は載せない。日付だけ違う自動起票も同じものとして扱う', () => {
  const cards = cardsOf(card('UI-FIX-CAUSE-A11Y-20261208', 'a'));
  assert.deepEqual(decide({ id: 'UI-FIX-CAUSE-A11Y-20261215' }, cards), { action: 'exists', into: 'UI-FIX-CAUSE-A11Y-20261208' });
  assert.equal(decide({ id: 'UI-FIX-CAUSE-TITLE-20261215' }, cards).action, 'file');
});

test('親カードが引き受けた ID は親へ寄せる', () => {
  const cards = cardsOf(card('PARENT-01', 'p', '- **統合対象** OLD-01 OLD-02'));
  assert.deepEqual(decide({ id: 'OLD-02' }, cards), { action: 'adopted', into: 'PARENT-01' });
});

test('統合の行き先を鎖の最後までたどり、親が閉じた後の再検出は再発として載せる', () => {
  const ledger = { 'A-01': merged('B-01'), 'B-01': merged('C-01') };
  assert.deepEqual(decide({ id: 'A-01' }, cardsOf(card('C-01', 'c')), ledger), { action: 'adopted', into: 'C-01' });
  assert.equal(decide({ id: 'A-01' }, [], ledger).recurrence, true);
  assert.throws(() => intake.resolveMergedId('X-01', { 'X-01': merged('Y-01'), 'Y-01': merged('X-01') }), /循環/);
});

test('見送りは理由とともに止め、日付が来る・条件が変わる・重大のときは載せる', () => {
  const ledger = { 'UI-FIX-CAUSE-TITLE-20261201': dropped('2027-01-10') };
  const id = 'UI-FIX-CAUSE-TITLE-20261215';
  assert.equal(decide({ id }, [], ledger).action, 'dropped');
  assert.equal(decide({ id, critical: true }, [], ledger).action, 'file');
  assert.equal(decide({ id }, [], ledger, { reopenBecause: '流入が増えた' }).action, 'file');
  assert.equal(decide({ id }, [], { 'UI-FIX-CAUSE-TITLE-20261201': dropped('2026-12-15') }).action, 'file');
  assert.equal(decide({ id }, [], { 'UI-FIX-CAUSE-TITLE-20261201': dropped('AdSense を戻したとき') }).action, 'dropped');
});

test('完了した ID がもう一度見つかれば再発として載せ、日付違いの次の束は再発と呼ばない', () => {
  const done = { status: 'completed', completedAt: '2026-12-01T00:00:00Z' };
  assert.equal(decide({ id: 'CRITIC-PATTERN-YEAR' }, [], { 'CRITIC-PATTERN-YEAR': done }).recurrence, true);
  assert.equal(decide({ id: 'GSC-COV-5XX-20261215' }, [], { 'GSC-COV-5XX-20261208': done }).recurrence, false);
});

test('題が似たカードは起票の前に示し、機械だけでは統合しない', () => {
  const cards = cardsOf(card('SEARCH-01', '検索結果の絞り込みが URL に残らない'), card('MAP-01', '市区町村地図の凡例が切れる'));
  const draft = { id: 'SEARCH-02', title: '検索の絞り込みが URL に残らないのを直す' };
  const held = decide(draft, cards, {}, { interactive: true });
  assert.equal(held.action, 'similar');
  assert.deepEqual(held.similar.map((s) => s.id), ['SEARCH-01']);
  assert.equal(decide(draft, cards, {}, { interactive: true, newBecause: '対象の画面が別' }).action, 'file');
  assert.equal(decide({ id: 'COST-01', title: 'R2 の課金が増えた' }, cards, {}, { interactive: true }).action, 'file');
});

test('自動起票は検出元ごとの枚数で止め、重大は上限の外に置く', () => {
  const cards = cardsOf(card('UI-FIX-A-20261201', 'a'), card('GSC-COV-X-20261201', 'x'));
  const draft = (id, critical = false) => ({ id, critical, markdown: card(id, id).trim() });
  const { accepted, held } = intake.planIntake(
    [draft('UI-FIX-B-20261215', true), draft('UI-FIX-C-20261215'), draft('UI-FIX-D-20261215', true)],
    { cards, ledgerItems: {}, today: TODAY, prefix: 'UI-FIX', maxOpen: 2 },
  );
  assert.deepEqual(accepted.map((c) => c.id), ['UI-FIX-B-20261215', 'UI-FIX-D-20261215']);
  assert.deepEqual(held.map((h) => [h.id, h.action]), [['UI-FIX-C-20261215', 'over-limit']]);
});

test('差し込みは何度呼んでも増えず、既存のカードを壊さない', () => {
  const before = backlog(card('KEEP-01', 'k'));
  const add = { id: 'NEW-01', tier: '🔴', markdown: card('NEW-01', 'n').trim() };
  const once = intake.insertCards(before, [add]);
  const twice = intake.insertCards(once.text, [add]);
  assert.deepEqual([once.inserted, twice.inserted], [['NEW-01'], []]);
  assert.equal(twice.text, once.text);
  assert.deepEqual(parseBacklog(once.text).map((c) => [c.id, c.tier]), [['NEW-01', 'high'], ['KEEP-01', 'mid']]);
});

test('削除は対象の 1 枚だけを消し、引き受けと観測の追記は 2 回目に増えない', () => {
  const text = backlog(card('A-01', 'a'), card('B-01', 'b'), card('C-01', 'c'));
  const removed = intake.removeCard(text, 'B-01');
  assert.deepEqual(parseBacklog(removed).map((c) => c.id), ['A-01', 'C-01']);
  assert.throws(() => intake.removeCard(removed, 'B-01'), /0 枚/);
  const adopted = intake.adoptId(removed, 'A-01', ['B-01']);
  assert.equal(intake.adoptId(adopted, 'A-01', ['B-01']), adopted);
  assert.match(intake.adoptId(adopted, 'A-01', ['Z-01']), /統合対象\*\* B-01 Z-01/);
  const noted = intake.appendLine(adopted, 'C-01', '- **観測** x');
  assert.equal(intake.appendLine(noted, 'C-01', '- **観測** x'), noted);
  assert.equal(parseBacklog(noted).length, 2);
});

test('統合・見送りの ID が理由なしに戻っていれば見つけ、再発と書いてあれば通す', () => {
  const ledger = { 'A-01': merged('P-01'), 'B-01': dropped('x'), 'C-01': { status: 'completed' } };
  const cards = cardsOf(card('A-01', 'a'), card('B-01', 'b', `- **再発** ${TODAY} に再検出`), card('C-01', 'c'));
  assert.deepEqual(intake.reappearedIds(cards, ledger).map((r) => r.id), ['A-01']);
});

test('優先段・期日・待ちの変更は置き場ごと移し、ほかのカードと起票日に触らず、理由の行を残す', () => {
  const { parseAnnual } = require('../backlog-lib.cjs');
  const filed = (id) => card(id, id).replace('[実行:対話]', '[実行:対話] [起票:2026-11-01] [進行中]');
  const texts = { backlog: backlog(filed('A-01'), filed('B-01')), annual: `# a\n\n## 2026-12\n\n${card('Y-01', 'y')}\n## 2027-03\n\n${card('Z-01', 'z')}` };
  const at = (t, id) => [...parseBacklog(t.backlog), ...parseAnnual(t.annual)].filter((c) => c.id === id);

  const low = intake.updateCard(texts, 'A-01', { tier: 'low', wip: false }, '- **変更** 根拠なし');
  assert.deepEqual([at(low, 'A-01')[0].tier, at(low, 'A-01')[0].wip, at(low, 'A-01')[0].filed], ['low', false, '2026-11-01']);
  assert.match(at(low, 'A-01')[0].body, /根拠なし$/);
  assert.equal(low.annual, texts.annual);
  assert.equal(at(low, 'B-01')[0].wip, true);

  const watch = intake.updateCard(texts, 'B-01', { waits: ['観測'], due: '2027-01-09', wip: false }, '- **変更** x');
  assert.deepEqual(parseBacklog(watch.backlog).map((c) => c.id), ['A-01']);
  assert.deepEqual(parseAnnual(watch.annual).map((c) => [c.id, c.month]), [['Y-01', '2026-12'], ['B-01', '2027-01'], ['Z-01', '2027-03']]);
  const back = intake.updateCard(watch, 'B-01', { waits: [] }, '- **変更** 戻す');
  assert.deepEqual([at(back, 'B-01').length, at(back, 'B-01')[0].tier, at(back, 'B-01')[0].waits], [1, 'mid', []]);

  const stay = intake.updateCard(texts, 'A-01', { due: '2026-12-20' }, '- **変更** y');
  const inserted = stay.backlog.split('\n').filter((l) => !texts.backlog.split('\n').includes(l));
  assert.deepEqual(inserted.length, 2, 'タグ行と理由の行だけが変わる');
  assert.equal(stay.backlog.split('\n').length, texts.backlog.split('\n').length + 1);
  assert.throws(() => intake.updateCard(texts, 'A-01', { waits: ['観測'] }, 'x'), /期日が要る/);
});

test('担当の書式を直すときに他のカード・引継ぎの種類・コード例を変えない', () => {
  const example = '```\n- **担当工程** 例\n```';
  const step = '[M] `todo-curator` 実例を照合する。';
  const agents = new Set(['todo-curator']);
  for (const label of ['担当工程', '引継ぎ']) {
    const line = '- **' + label + '** 未整形';
    const texts = { backlog: backlog(card('A-01', 'a', example + '\n' + line), card('B-01', 'b', line)), annual: '' };
    const result = intake.updateCard(texts, 'A-01', { step, agents }, '理由');
    assert.equal(result.backlog, texts.backlog.replace(line, line.replace('未整形', step) + '\n理由'));
    for (const invalid of ['未整形', '[S] `unknown` 照合', step + '\n追記']) {
      assert.throws(() => intake.updateCard(texts, 'A-01', { step: invalid, agents }, '理由'));
    }
    for (const body of [example, line + '\n' + line]) {
      const ambiguous = { ...texts, backlog: backlog(card('A-01', 'a', body)) };
      assert.throws(() => intake.updateCard(ambiguous, 'A-01', { step, agents }, '理由'), /1行/);
    }
  }
});
