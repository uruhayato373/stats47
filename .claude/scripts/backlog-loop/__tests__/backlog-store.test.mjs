/**
 * 台帳の読み書きの契約: 並行しても欠けない・途中で落ちても続きから終わる・閉じたカードの行き先が残る。
 * 実物の台帳には書かない (一時フォルダを root として渡す)。
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

import { createStore } from '../backlog-store.mjs';

const STORE_URL = pathToFileURL(path.resolve(import.meta.dirname, '../backlog-store.mjs')).href;
const PARALLEL = 12;
const cardText = (id, body = '完了条件: x') => `### [${id}] ${id}\nタグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-12-01]\n\n${body}\n`;

function fixture(t, ...cards) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'backlog-store-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const todo = path.join(root, '.claude/todo');
  fs.mkdirSync(todo, { recursive: true });
  fs.writeFileSync(path.join(todo, 'backlog.md'), `# b\n\n## 🔴 高\n\n## 🟡 中\n\n${cards.join('\n')}`);
  fs.writeFileSync(path.join(todo, 'annual.md'), `# a\n\n## 2027-01\n\n${cardText('ANNUAL-01')}`);
  return { root, store: createStore(root), backlogPath: path.join(todo, 'backlog.md'), todo };
}
const ids = (store) => store.readCards().map((c) => c.id).sort();

test('統合すると旧カードが消え、行き先が親と実行台帳の両方に残り、旧カードの引き受けも移る', (t) => {
  const { store } = fixture(t, cardText('A-01'), cardText('B-01', '- **統合対象** OLD-01'));
  store.merge('B-01', 'A-01', { reason: '同じ原因' });
  assert.deepEqual(ids(store), ['A-01', 'ANNUAL-01']);
  assert.match(store.locate('A-01').body, /統合対象\*\* B-01 OLD-01/);
  assert.deepEqual([store.readLedger().items['B-01'].status, store.readLedger().items['B-01'].resolution.into], ['merged', 'A-01']);
  assert.throws(() => store.merge('A-01', 'NONE-01', { reason: 'x' }), /0 枚/);
  assert.deepEqual(ids(store), ['A-01', 'ANNUAL-01'], '統合先が無ければ何も消さない');
});

test('見送りは理由か再検討の条件が欠けると 1 文字も書かない。年間計画のカードも扱える', (t) => {
  const { store } = fixture(t, cardText('A-01'));
  assert.throws(() => store.drop('A-01', { reason: '', reopenWhen: 'x' }), /理由/);
  assert.throws(() => store.drop('A-01', { reason: 'x', reopenWhen: '' }), /再検討/);
  assert.deepEqual(ids(store), ['A-01', 'ANNUAL-01']);
  store.drop('ANNUAL-01', { reason: 'x', reopenWhen: '2027-04-01' });
  assert.deepEqual(ids(store), ['A-01']);
});

test('実行台帳を書いた直後に落ちても、同じ操作をもう一度すれば終わる', (t) => {
  const { store, backlogPath } = fixture(t, cardText('A-01'), cardText('B-01'));
  const before = fs.readFileSync(backlogPath, 'utf8');
  store.merge('B-01', 'A-01', { reason: 'x' });
  fs.writeFileSync(backlogPath, before); // 台帳の行だけが残った状態を作る
  store.merge('B-01', 'A-01', { reason: 'x' });
  assert.deepEqual(ids(store), ['A-01', 'ANNUAL-01']);
});

test('完了の記録が無いカードは消さない', (t) => {
  const { store } = fixture(t, cardText('A-01'));
  assert.throws(() => store.removeCompleted('A-01'), /完了の記録が無い/);
  assert.deepEqual(ids(store), ['A-01', 'ANNUAL-01']);
});

test('同じ監査を繰り返しても増えず、並行して起票しても欠けない', async (t) => {
  const { root, store, todo } = fixture(t);
  const script = (i) => `import { createStore } from ${JSON.stringify(STORE_URL)};
    const id = "UI-FIX-P${i}-20261215";
    createStore(${JSON.stringify(root)}).fileAuto([{ id, markdown: "### [" + id + "] x\\nタグ: [UI・UX]\\n\\n本文" }], { prefix: "UI-FIX", maxOpen: 99, today: "2026-12-15" });`;
  const round = () => Promise.all(Array.from({ length: PARALLEL }, (_, i) => new Promise((resolve) => {
    spawn(process.execPath, ['--input-type=module', '-e', script(i)], { stdio: 'inherit' }).on('close', resolve);
  })));
  assert.deepEqual(await round(), Array(PARALLEL).fill(0));
  assert.equal(ids(store).length, PARALLEL + 1);
  await round();
  assert.equal(ids(store).length, PARALLEL + 1);
  assert.deepEqual(fs.readdirSync(todo).sort(), ['annual.md', 'backlog.md'], 'ロックと一時ファイルを残さない');
});

test('変更は理由の行を残して置き場をまたいで移り、どちらの台帳でも 1 枚のまま', (t) => {
  const { store } = fixture(t, cardText('A-01'));
  assert.equal(store.update('A-01', { waits: ['観測'], due: '2027-01-09' }, '実測 3 件', '2026-12-15').to.source, 'annual');
  assert.match(store.locate('A-01').body, /変更 \(2026-12-15\)\*\* 実測 3 件/);
  assert.equal(store.update('A-01', { waits: [], tier: 'high' }, '戻す').to.tier, 'high');
  assert.deepEqual(ids(store), ['A-01', 'ANNUAL-01']);
});
