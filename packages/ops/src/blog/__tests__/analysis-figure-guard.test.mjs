// 図の一括の描き直し (regenerate-blog-svgs.yml → generate-article-charts.ts) が、問いの分析の図を旧形式で上書きしないことを固定する。
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { isAnalysisFigure } from '../analysis-figure-guard.mjs';

const ROOT = path.join(import.meta.dirname, '../../../../..');
const TYPED = '<svg width="1080" height="1350" data-image-template="line"><text>分析の図</text></svg>';
const OLD = '<svg width="800" height="400"><text>旧形式</text></svg>';

test('分析のスクリプトが出典に書いた図は分析の図', () => {
  assert.equal(isAnalysisFigure({ source: { generatedBy: '.claude/scripts/analysis/analysis-draft.ts' }, svg: null, hasAnalysisSummary: false }), true);
  assert.equal(isAnalysisFigure({ source: { generatedBy: 'generate-article-charts.ts' }, svg: OLD, hasAnalysisSummary: false }), false);
});

test('分析の出力を持つ記事の型の画像は、出典が欠けていても分析の図', () => {
  assert.equal(isAnalysisFigure({ source: null, svg: TYPED, hasAnalysisSummary: true }), true);
  assert.equal(isAnalysisFigure({ source: null, svg: OLD, hasAnalysisSummary: true }), false, '旧形式の図は描き直してよい');
  assert.equal(isAnalysisFigure({ source: null, svg: TYPED, hasAnalysisSummary: false }), false, '分析の無い記事の型の画像は従来どおり');
});

test('一括の描き直しを実行しても、分析の折れ線の SVG は変わらない', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'analysis-guard-'));
  try {
    const data = path.join(base, 'a-slug', 'data');
    fs.mkdirSync(data, { recursive: true });
    const lineData = { title: '推移', chartType: 'line', unit: '％', series: [{ label: 'A', data: [{ year: 2013, value: 1 }, { year: 2023, value: 2 }] }] };
    fs.writeFileSync(path.join(data, 'x-lines.json'), JSON.stringify(lineData));
    fs.writeFileSync(path.join(data, 'x-lines.source.json'), JSON.stringify({ kind: 'derived', generatedBy: '.claude/scripts/analysis/analysis-draft.ts' }));
    fs.writeFileSync(path.join(data, 'x-lines.svg'), TYPED);
    fs.writeFileSync(path.join(data, 'x-lines-dark.svg'), TYPED);
    const done = spawnSync('npx', ['tsx', '.claude/scripts/blog/generate-article-charts.ts', '--base', base, '--slug', 'a-slug'], { cwd: ROOT, encoding: 'utf8' });
    assert.match(done.stdout, /問いの分析の図は描き直さない.*x-lines\.json/);
    assert.equal(fs.readFileSync(path.join(data, 'x-lines.svg'), 'utf8'), TYPED);
    assert.equal(fs.readFileSync(path.join(data, 'x-lines-dark.svg'), 'utf8'), TYPED);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
