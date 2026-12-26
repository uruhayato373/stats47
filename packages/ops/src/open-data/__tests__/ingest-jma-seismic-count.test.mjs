import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { JMA_PREFECTURE_CODES, METRIC_KEY, REQUEST_INTERVAL_MS, fetchRows, ingest, parseResponse } from '../ingest-jma-seismic-count.mjs';
import { loadMetricConfig } from '../ingest-source-files.mjs';

const zero = { S2: 0, S3: 0, S4: 0, SA: 0, SB: 0, SC: 0, SD: 0, S7: 0 };
const body = (code, years, over = {}) => ({
  res: [...years.map((y, i) => ({ lb: `${y}年`, ...zero, S1: i + 1, SS: i + 1, ...over })), { lb: '合計', ...zero, S1: 3, SS: 3 }],
  str: [`観測された震度 ： ${code} で 震度１以上 を観測`],
});
/** 送られた pref[] を読んで、その県の応答を返す fetch の代わり */
const fakeFetch = (years, { missing } = {}) => async (_url, { body: form }) => {
  const code = form.get('pref[]');
  return { ok: true, status: 200, json: async () => body(code, code === missing ? years.slice(1) : years) };
};

test('都道府県の番号は 47 個で重複がなく、山口県が 70', () => {
  assert.equal(new Set(JMA_PREFECTURE_CODES).size, 47);
  assert.equal(JMA_PREFECTURE_CODES[PREFECTURES.findIndex((p) => p.prefName === '山口県')], '70');
});

test('47 県 × 全年の行を、間隔を空けて作る', async () => {
  const waits = [];
  const rows = await fetchRows({ from: 2024, to: 2025, fetchFn: fakeFetch([2024, 2025]), sleep: async (ms) => waits.push(ms) });
  assert.equal(rows.length, 94);
  assert.deepEqual(rows[0], { areaName: '北海道', yearCode: '2024', value: 1 });
  assert.equal(waits.length, 46);
  assert.ok(waits.every((ms) => ms === REQUEST_INTERVAL_MS));
});

test('問い合わせと合わない応答は落とす', () => {
  assert.throws(() => parseResponse(body('20', [2024, 2025]), '10', 2024, 2025), /検索条件/);
  assert.throws(() => parseResponse(body('10', [2024]), '10', 2024, 2025), /2 年分/);
  assert.throws(() => parseResponse(body('10', [2023, 2025]), '10', 2024, 2025), /年の行/);
  assert.throws(() => parseResponse(body('10', [2024, 2025], { S2: 1 }), '10', 2024, 2025), /震度別の和/);
});

test('1 県でも年が欠ければ何も書かない', async (t) => {
  const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jma-'));
  t.after(() => fs.rmSync(stageDir, { recursive: true, force: true }));
  const config = { ...loadMetricConfig(METRIC_KEY), years: { from: 2024, to: 2025 } };
  await assert.rejects(ingest({ stageDir, fetchFn: fakeFetch([2024, 2025], { missing: '80' }), sleep: async () => {}, loadConfig: () => config }), /pref 80/);
  assert.deepEqual(fs.readdirSync(stageDir), []);
});

test('指標定義の復元手順がこの取り込みを指し、external-metric-ingest.yml から起動できる (既定は dry run)', () => {
  assert.match(loadMetricConfig(METRIC_KEY).source.config.provenance.restore, /ingest-jma-seismic-count\.mjs --write-local/);
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
  const workflow = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/external-metric-ingest.yml'), 'utf8'));
  const { ingest: choice, dry_run: dryRun } = workflow.on.workflow_dispatch.inputs;
  assert.ok(choice.options.includes('jma-seismic-count'));
  assert.equal(dryRun.default, 'true');
  const run = workflow.jobs.ingest.steps.find((s) => s.run?.includes('case "$INGEST"')).run;
  assert.match(run, /jma-seismic-count\) script=packages\/ops\/src\/open-data\/ingest-jma-seismic-count\.mjs;/);
});
