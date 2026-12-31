import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { MANIFEST, METRICS, areaStep, assertConsistency, assertMatchesPublished, buildRiceRows, downloadSources, ownYears } from '../ingest-rice-crop.mjs';
import { assertRiceLayout, parseRiceWorkbook } from '../lib/parse-rice-crop.mjs';

const { METRICS_REGISTRY } = requireTs('../../../../data-configs/src/registry.ts', import.meta.url);

// 農林水産省「作物統計」収穫量累年統計 水稲 (取得 2026-12-17) の 2019〜2025 年産を、全国と 47 県について写した fixture。
const fixture = JSON.parse(fs.readFileSync(new URL('./fixtures/rice-crop-2019-2025.json', import.meta.url), 'utf8'));
const sources = () => new Map(Object.entries(fixture).map(([name, years]) => [name, { name, years: new Map(Object.entries(years).map(([y, v]) => [y, { ...v }])) }]));
const RANGE = { from: 2019, to: 2025 };

test('指標定義は 3 指標とも 2019〜2025 年産・暦年・単位が取り込みの宣言と同じ', () => {
  for (const m of METRICS) {
    const c = METRICS_REGISTRY[m.key];
    // 2018 年より前は e-Stat の累年の表から足す (data-refresh)。この取り込みが作るのは 2019 年から
    assert.deepEqual(ownYears(c), RANGE);
    assert.equal(c.yearFormat, 'calendar');
    assert.equal(c.unit, m.unit);
    assert.equal(c.source.kind, 'external');
    assert.match(c.note, /令和2年産/);
  }
});

test('MANIFEST は全国と 47 県の 48 本で、名前と SHA-256 が重ならない', () => {
  assert.equal(MANIFEST.length, 48);
  assert.equal(new Set(MANIFEST.map((m) => m.name)).size, 48);
  assert.equal(new Set(MANIFEST.map((m) => m.sha256)).size, 48);
  assert.ok(MANIFEST.every((m) => /^[0-9a-f]{64}$/.test(m.sha256) && /^\d{12}$/.test(m.statInfId)));
});

test('3 指標 × 7 年 × 47 県の行を作り、2019 年産の北海道と東京を原典の値と突き合わせる', () => {
  const rows = buildRiceRows({ sources: sources(), ...RANGE });
  for (const m of METRICS) assert.equal(rows[m.key].length, 47 * 7);
  const pick = (key, area, year) => rows[key].find((r) => r.areaName === area && r.yearCode === year).value;
  assert.equal(pick('rice-harvest-volume', '北海道', '2019'), 588100);
  assert.equal(pick('rice-yield-per-10a', '東京都', '2019'), 402);
  assert.equal(pick('rice-cultivated-area', '東京都', '2025'), 112);
});

test('県の和が全国と合い、作付面積×10a収量が収穫量と合う (原典の丸めの範囲)', () => {
  const report = assertConsistency({ sources: sources(), ...RANGE });
  assert.equal(report.length, 7);
  assert.ok(report.every((r) => r.worstAreaYieldToleranceUse <= 1));
});

test('値を 1 つ動かす・全国の行が違う・年や値が欠けると落ちる', () => {
  const harvest = sources();
  harvest.get('新潟').years.get('2023').harvest += 10000;
  assert.throws(() => assertConsistency({ sources: harvest, ...RANGE }), /2023: harvest sum|新潟県 2023/);

  const national = sources();
  national.get('全国').years.get('2021').area += 5000;
  assert.throws(() => assertConsistency({ sources: national, ...RANGE }), /2021: area sum/);

  const yieldOff = sources();
  yieldOff.get('秋田').years.get('2024').yieldPer10a += 20;
  assert.throws(() => assertConsistency({ sources: yieldOff, ...RANGE }), /秋田県 2024: area\*yield|2024: yield from sums/);

  const gap = sources();
  gap.get('沖縄').years.delete('2022');
  assert.throws(() => buildRiceRows({ sources: gap, ...RANGE }), /沖縄県 2022: no row/);
  const empty = sources();
  empty.get('鳥取').years.get('2020').harvest = null;
  assert.throws(() => buildRiceRows({ sources: empty, ...RANGE }), /鳥取県 2020 harvest: no value/);
});

test('丸めの幅は値の大きさで決まる (作付面積は 1000ha 以上で 10ha 刻み)', () => {
  assert.equal(areaStep(999), 1);
  assert.equal(areaStep(1000), 10);
});

test('公開中の値が変わる・消える・指標が違うと落ちる', () => {
  const rows = buildRiceRows({ sources: sources(), ...RANGE })['rice-harvest-volume'];
  const published = { metricKey: 'rice-harvest-volume', rows: PREFECTURES.map((p) => ({ areaCode: p.prefCode, areaName: p.prefName, yearCode: '2019',
    value: rows.find((r) => r.areaCode === p.prefCode && r.yearCode === '2019').value })) };
  assert.equal(assertMatchesPublished('rice-harvest-volume', rows, published), 47);
  const changed = structuredClone(published);
  changed.rows[0].value += 100;
  assert.throws(() => assertMatchesPublished('rice-harvest-volume', rows, changed), /1 published values differ/);
  assert.throws(() => assertMatchesPublished('rice-yield-per-10a', rows, published), /metricKey mismatch/);
  assert.throws(() => assertMatchesPublished('rice-harvest-volume', rows.filter((r) => r.yearCode !== '2019'), published), /47 published values differ/);
});

test('取得したファイルの SHA-256 が固定と違えば書かない', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rice-crop-test-'));
  try {
    await assert.rejects(downloadSources(dir, async () => Buffer.from('changed')), /SHA-256 mismatch/);
    assert.deepEqual(fs.readdirSync(dir), []);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('見出し行の文言が想定の列と違えば落ちる', () => {
  const sheet = (edits = {}) => {
    const rows = new Map();
    const set = (r, c, v) => { if (!rows.has(r)) rows.set(r, new Map()); rows.get(r).set(c, v); };
    set(3, 0, '東京'); set(4, 1, '作付面積\n（子実用）'); set(4, 26, '収穫期'); set(5, 26, 'ふるい目幅1.70mm\nで選別');
    set(6, 26, '10a当たり収量'); set(6, 27, '収穫量\n（子実用）'); set(7, 1, 'ha'); set(7, 26, 'kg'); set(7, 27, 't');
    for (const [[r, c], v] of Object.entries(edits).map(([k, v]) => [k.split(',').map(Number), v])) set(r, c, v);
    return { rows };
  };
  assert.doesNotThrow(() => assertRiceLayout(sheet(), '東京'));
  assert.throws(() => assertRiceLayout(sheet(), '大阪'), /sheet title/);
  assert.throws(() => assertRiceLayout(sheet({ '5,26': '生産者が使用している\nふるい目幅で選別' }), '東京'), /1\.70mm sieve/);
  assert.throws(() => assertRiceLayout(sheet({ '6,27': '収穫量\n（主食用）' }), '東京'), /収穫量/);
  assert.throws(() => assertRiceLayout(sheet({ '7,27': 'kg' }), '東京'), /kg/);
});

// 原本の .xls を手元に取得してあるとき (RICE_CROP_SRC_DIR=<--download の出力先>) だけ、実ファイルの解析を確かめる。
test('取得済みの原本 (東京) を解析すると 2019 年産の値が取れる', { skip: !process.env.RICE_CROP_SRC_DIR }, () => {
  const parsed = parseRiceWorkbook(fs.readFileSync(`${process.env.RICE_CROP_SRC_DIR}/東京.xls`), '東京');
  assert.deepEqual(parsed.years.get('2019'), { area: 129, yieldPer10a: 402, harvest: 519 });
});

// 値を R2 に上げる経路は external-metric-ingest.yml だけ。選択肢に無いと、2020 年産以降の値が入らない (2026-12-19)
test('external-metric-ingest.yml がこの取り込みを、原典を落としてから起動できる', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const YAML = (await import('yaml')).default;
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
  const workflow = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/external-metric-ingest.yml'), 'utf8'));
  assert.ok(workflow.on.workflow_dispatch.inputs.ingest.options.includes('rice-crop'));
  const steps = workflow.jobs.ingest.steps;
  const run = steps.find((s) => s.run?.includes('case "$INGEST"')).run;
  assert.match(run, /rice-crop\) script=packages\/ops\/src\/open-data\/ingest-rice-crop\.mjs;.*--src-dir \.local\/rice-crop-src/);
  const download = steps.find((s) => s.if === "inputs.ingest == 'rice-crop'");
  assert.match(download.run, /ingest-rice-crop\.mjs --download \.local\/rice-crop-src/);
  assert.ok(steps.indexOf(download) < steps.findIndex((s) => s.run?.includes('$INGEST_ARGS --write-local')));
});
