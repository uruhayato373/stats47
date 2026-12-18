import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { parseDvConsultations } from '../lib/parse-dv-consultations.mjs';
import { buildRows, SOURCES } from '../ingest-dv-consultations.mjs';

const fixture = (y) => fs.readFileSync(new URL(`./fixtures/dv-consultations-${y}.txt`, import.meta.url), 'utf8');
const parsed = () => [2022, 2023, 2024].map((year) => ({ year, result: parseDvConsultations(fixture(year), { fiscalYear: year }) }));

test('3 年度 × 47 県の行が作れ、年度ごとの和が全国の公表値と一致する', () => {
  const rows = buildRows(parsed());
  assert.equal(rows.length, 141);
  for (const y of [2022, 2023, 2024]) {
    const ys = rows.filter((r) => r.yearCode === String(y));
    assert.equal(ys.length, 47);
    assert.equal(ys.reduce((s, r) => s + r.value, 0), SOURCES[y].national[1]);
  }
  const tokyo = rows.find((r) => r.areaCode === '13000' && r.yearCode === '2024');
  assert.deepEqual([tokyo.value, tokyo.rank, tokyo.yearName], [24305, 1, '2024年度']);
});

test('全国の公表値と合わない解析結果では作らない', () => {
  const p = parsed();
  p[2].result.national.total += 1;
  assert.throws(() => buildRows(p), /全国の行/);
});

// 値を R2 に上げる経路は external-metric-ingest.yml だけ。選択肢に無いと、定義を公開しても値が入らず、
// 派生データの作り直しが「観測値が無い」で毎回落ちる (2026-12-18)。
test('external-metric-ingest.yml がこの取り込みを起動でき、pdftotext を入れる', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
  const workflow = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/external-metric-ingest.yml'), 'utf8'));
  assert.ok(workflow.on.workflow_dispatch.inputs.ingest.options.includes('dv-consultations'));
  const steps = workflow.jobs.ingest.steps;
  assert.match(steps.find((s) => s.run?.includes('case "$INGEST"')).run, /dv-consultations\) script=packages\/ops\/src\/open-data\/ingest-dv-consultations\.mjs;/);
  assert.ok(steps.some((s) => s.if?.split(' || ').includes("inputs.ingest == 'dv-consultations'") && s.run.includes('poppler-utils')));
});
