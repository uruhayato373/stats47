/**
 * CONTENT-FOLLOWUP-01 (2026-11-29) の検査の穴の回帰テスト。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { lintSvgContent } from '../../../../svg-builder/src/lint/svg-lint.mjs';
import { resolveSlugArticle } from '../lib/resolve-article.mjs';
import { checkValueClaims } from '../lint/article-factual-check.mjs';
import { lintTitlePromises } from '../lint/title-promise-lint.mjs';

// ゲートは .ts を読む。型を外せない Node (22.14 など) でも動くよう tsx を通す
const GATE = fileURLToPath(new URL('../quality-gate.mjs', import.meta.url));

function tmp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stats47-followup-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
const write = (file, body) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
};
const svg = (attrs, body) => `<svg ${attrs} viewBox="0 0 1080 1350" width="1080" height="1350">${body}</svg>`;

test('(2) 中身の無い図はエラーにする', () => {
  assert.match(lintSvgContent(svg('', '<style>.a{}</style>')).errors.join(), /中身の無い図/);
  const frameOnly = svg('data-image-template="line" data-theme="light"', '<rect width="1" height="1"/><text>推移</text>');
  assert.match(lintSvgContent(frameOnly, 'a-trend.svg').errors.join(), /線も点も無い/);
  const drawn = svg('data-image-template="line" data-theme="light"', '<polyline points="0,0 1,1"/>');
  assert.deepEqual(lintSvgContent(drawn, 'a-trend.svg').errors, []);
});

test('(3) 「N%の県」の並びは値を後ろの県に結び付ける', () => {
  const gt = {
    埼玉: [{ value: 18.7, unit: '％', label: '民生費割合' }],
    大阪: [{ value: 17.4, unit: '％', label: '民生費割合' }],
  };
  assert.deepEqual(checkValueClaims('上位は約18.7%の埼玉県、約17.4%の大阪府です。', gt), []);
  // 後ろの県の値が違えば、後ろの県の誤りとして出す
  const wrong = checkValueClaims('上位は約18.7%の埼玉県、約12.0%の大阪府です。', gt);
  assert.equal(wrong.length, 1);
  assert.match(wrong[0], /大阪/);
});

test('(6) 型から作られていない統計の図を quality-gate が blocker で止める (一覧に無い図)', (t) => {
  const dir = tmp(t);
  write(path.join(dir, 'article.md'), '---\ntitle: 題\npublished: false\n---\n\n![図](data/a-timeseries.svg)\n');
  write(path.join(dir, 'data/a-timeseries.svg'), '<svg viewBox="0 0 680 420" width="680" height="420"><polyline points="0,0 1,1"/></svg>');
  const out = JSON.parse(spawnSync(process.execPath, ['--import', 'tsx', GATE, path.join(dir, 'article.md')], { encoding: 'utf8' }).stdout);
  assert.equal(out.checks.nonTemplateCharts, 1);
  assert.ok(out.blockers.some((w) => w.includes('型から作られていない統計の図')));
});

test('(8) 時系列の倍率の題は県の間の比と照らさない', () => {
  const gt = {
    東京: [{ rank: 1, value: 200, source: 'a.json' }],
    秋田: [{ rank: 2, value: 100, source: 'a.json' }],
  };
  const rules = (title) =>
    lintTitlePromises(`---\ntitle: ${title}\n---\n東京と秋田、東京と秋田。約 3.6 倍です。\n`, gt).map((f) => f.rule);
  // 図の比 (2 倍) の表が 40 県に満たないと比べないので、県を 2 つ挙げて比べさせる
  assert.deepEqual(rules('東京と秋田の民生費は32年で約3.6倍'), []);
  assert.deepEqual(rules('東京と秋田は1990年度から約3.6倍'), []);
  assert.deepEqual(rules('東京は秋田の約3.6倍'), ['ratio-wrong']);
});

test('(10) slug は下書きと食い違う古い staging より下書きを読む', (t) => {
  const root = tmp(t);
  const draft = path.join(root, 'contents/blog/a');
  const staged = path.join(root, '.local/r2/app/blog/a');
  write(path.join(draft, 'article.md'), '---\npublished: false\n---\n本文\n');
  write(path.join(draft, 'review.md'), 'verdict: PASS\n');
  // 公開の段の写し (publishedAt / published だけが違う) は staging を読む
  write(path.join(staged, 'article.md'), '---\npublishedAt: 2026-11-29\npublished: true\n---\n本文\n');
  write(path.join(staged, 'review.md'), 'verdict: PASS\n');
  assert.equal(resolveSlugArticle(root, 'a').articlePath, path.join(staged, 'article.md'));
  // 審査前の古い写し
  fs.rmSync(path.join(staged, 'review.md'));
  assert.deepEqual(resolveSlugArticle(root, 'a'), { articlePath: path.join(draft, 'article.md'), staleStaging: true });
  // 下書きが無ければ staging
  fs.rmSync(draft, { recursive: true });
  assert.equal(resolveSlugArticle(root, 'a').articlePath, path.join(staged, 'article.md'));
});
