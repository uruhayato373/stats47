import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { AVERAGE_KEY, METRIC_KEYS, SUBJECTS, assertMatchesPublished, buildAssessmentRows, overallRates } from '../ingest-national-assessment.mjs';
import { ROOT } from '../lib/contracts.mjs';

const { METRICS_REGISTRY } = requireTs('../../../../data-configs/src/registry.ts', import.meta.url);

function observations(years) {
  const map = new Map();
  for (const year of years) {
    for (const p of PREFECTURES) SUBJECTS.forEach((s, i) => map.set(`${year}:${s.id}:${p.prefCode}`, 60 + i));
  }
  return map;
}

test('5 指標の定義は同じ 4 年度を持つ', () => {
  for (const key of METRIC_KEYS) {
    assert.deepEqual(METRICS_REGISTRY[key].years, { from: 2022, to: 2025 }, key);
    assert.match(METRICS_REGISTRY[key].note, /年度をまたいだ正答率の水準は単純に比べられない/, key);
  }
});

test('年度ごとに教科の 47 県と、4 教科の単純平均を作る', () => {
  const rows = buildAssessmentRows(observations([2022, 2023]), [2022, 2023]);
  assert.equal(rows[SUBJECTS[0].metricKey].length, 94);
  assert.equal(rows[AVERAGE_KEY].length, 94);
  assert.equal(rows[AVERAGE_KEY][0].value, 61.5);
});

test('1 県でも欠けると落ちる', () => {
  const map = observations([2022]);
  map.delete('2022:junior-high-mathematics:47000');
  assert.throws(() => buildAssessmentRows(map, [2022]), /2022 junior-high-mathematics 沖縄県: undefined/);
});

test('2025 年度の公開値が変わると落ちる', () => {
  const rows = buildAssessmentRows(observations([2025]), [2025])[AVERAGE_KEY];
  const published = { metricKey: AVERAGE_KEY, rows: rows.map((r) => ({ ...r })) };
  assert.equal(assertMatchesPublished(AVERAGE_KEY, rows, published), 47);
  published.rows[0].value += 1;
  assert.throws(() => assertMatchesPublished(AVERAGE_KEY, rows, published), /1 published values differ: 北海道/);
});

test('県の xlsx の「全体」行は 対象問題数・県・全国 の順で読む', () => {
  const rows = new Map([
    [12, new Map([['A', '分類'], ['B', '区分']])],
    [13, new Map([['G', '67'], ['B', '全　体'], ['H', '66.8'], ['F', '14']])],
  ]);
  assert.deepEqual(overallRates(rows), { prefecture: 67, national: 66.8 });
  assert.throws(() => overallRates(new Map([[1, new Map([['A', '知識']])]])), /「全体」行が見つかりません/);
});

test('external-metric-ingest.yml がこの取り込みを起動でき、pdftotext を入れる', () => {
  const workflow = YAML.parse(fs.readFileSync(path.join(ROOT, '.github/workflows/external-metric-ingest.yml'), 'utf8'));
  assert.ok(workflow.on.workflow_dispatch.inputs.ingest.options.includes('national-assessment'));
  const steps = workflow.jobs.ingest.steps;
  assert.match(steps.find((s) => s.run?.includes('case "$INGEST"')).run, /national-assessment\) script=packages\/ops\/src\/open-data\/ingest-national-assessment\.mjs;/);
  assert.ok(steps.some((s) => s.if?.split(' || ').includes("inputs.ingest == 'national-assessment'") && s.run.includes('poppler-utils')));
});
