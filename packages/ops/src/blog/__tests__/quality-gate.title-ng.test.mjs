/**
 * quality-gate.mjs の NG_PATTERN「title 「N位」だけで終わる」の回帰テスト (BLOG-TUTORIAL-GATE-GAPS-01)。
 * 実行: node --test packages/ops/src/blog/__tests__/quality-gate.title-ng.test.mjs
 *
 * 旧実装は「N位」を含む引用符つきタイトルをすべて止め、名前 (「N位」で終わる) と判定がずれていた。
 * 「4位なのに空き家は37位」のように、対比 (curiosity gap) を持つタイトルまで止まっていた。
 * quality-gate.mjs は import 時に走る CLI なので、子プロセスで実行して blockers の NG_PATTERN だけを読む。
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// ゲートは .ts を読む。型を外せない Node (22.14 など) でも動くよう tsx を通す
const GATE = path.resolve(__dirname, '../quality-gate.mjs');
const NG_NAME = 'NG_PATTERN: title 「N位」だけで終わる';

function titleBlocked(title, body = '検査用の本文です。', ng = NG_NAME) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qg-title-'));
  try {
    fs.writeFileSync(
      path.join(dir, 'article.md'),
      `---\ntitle: ${title}\nseoTitle: "検査用の題"\npublished: false\n---\n\n## 本文\n\n${body}\n`
    );
    let stdout;
    try {
      stdout = execFileSync('node', ['--import', 'tsx', GATE, path.join(dir, 'article.md')], { encoding: 'utf8' });
    } catch (e) {
      stdout = e.stdout; // blocker があると exit 1。JSON は stdout に出ている
    }
    return JSON.parse(stdout).blockers.some((b) => b.startsWith(ng));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('★「N位」で終わり、gap の要素が無い事実羅列の題は止める', () => {
  assert.equal(titleBlocked('"穀類への支出、愛知県が1位で鳥取県が47位"'), true);
});

test('★「4位なのに空き家は37位」のように対比 (のに) で終わる題は止めない', () => {
  assert.equal(titleBlocked('"人口は4位なのに空き家は37位"'), false);
});

test('★N位を含むだけで、N位で終わらない題は止めない (旧実装は止めていた)', () => {
  assert.equal(titleBlocked('"あさり消費量1位は、山梨県なのか"'), false);
  assert.equal(titleBlocked('"1位の県と最下位の県、差は何倍か"'), false);
});

// BLOG-GATE-RANK-CONTEXT-01: 旧実装は `title: "…"` の形だけに掛かり、引用符なしの題が素通りした
test('★引用符なし・一重引用符の題も、N位で終わり gap が無ければ止める', () => {
  assert.equal(titleBlocked('穀類への支出、愛知県が1位で鳥取県が47位'), true);
  assert.equal(titleBlocked("'キャンプ場と高速道路、北海道が両方1位'"), true);
});

test('★引用符なしの題でも、gap の要素があるか N位で終わらなければ止めない', () => {
  assert.equal(titleBlocked('もやし消費量1位山形、沖縄の2.8倍差'), false);
  assert.equal(titleBlocked('人口は4位なのに空き家は37位'), false);
  assert.equal(titleBlocked('あさり消費量1位は、山梨県なのか'), false);
});

test('gap の要素 (なぜ・？・倍) を含む題は、N位で終わっても止めない', () => {
  assert.equal(titleBlocked('"なぜ山梨が1位なのか、そして47位は"'), false);
  assert.equal(titleBlocked('"1位と47位は約3.8倍"'), false);
});

test('年に桁区切りを付けた本文は止め、年数の「2,000年前」や金額は止めない', () => {
  const blocked = (body) => titleBlocked('検査用の題', body, 'NG_PATTERN: 年の桁区切り');
  assert.equal(blocked('2,018年から2025年までの変化です。'), true);
  assert.equal(blocked('約2,000年前の遺跡です。'), false);
  assert.equal(blocked('2018年の支出は12,018円でした。'), false);
});
