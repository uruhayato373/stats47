#!/usr/bin/env node
/**
 * 内閣府男女共同参画局「配偶者暴力相談支援センターにおける相談件数等」(令和 4〜6 年度の PDF) から
 * domestic-violence-consultations の観測値 (values.json) を作る。
 * --write-local で置き場 (--out-dir。既定 .local/r2) へ書く。R2 への反映は別工程。
 *   node packages/ops/src/open-data/ingest-dv-consultations.mjs [--pdf-dir <dir>] [--write-local] [--out-dir <dir>] [--out <report.json>]
 * <dir> に 2022soudan.pdf / 2023soudan.pdf / 2024soudan.pdf があればそれを使い、無ければ原典から取る (どちらも SOURCES の SHA-256 と照合する)。
 * --out は external-metric-ingest.yml が読む報告 (上げるキーと中身の SHA-256)。
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { parseDvConsultations, pdfToText } from './lib/parse-dv-consultations.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const METRIC_KEY = 'domestic-violence-consultations';
export const SOURCES = {
  2022: { filename: '2022soudan.pdf', sha256: 'ab90401104c7bf7704b321e6d5290c931cb2618b3d1c44fdd26d35629204f4e7', national: [309, 122211] },
  2023: { filename: '2023soudan.pdf', sha256: '6bbf16f7f16b64c125659058c2341bf341b588a121d2e23d9d0a4081e5afaebe', national: [313, 126743] },
  2024: { filename: '2024soudan.pdf', sha256: '8d8db15263c8f9d0e8f985ecac51a738c8354443137d85c4f43b4f4853138a3e', national: [317, 127796] },
};
const URL_BASE = 'https://www.gender.go.jp/policy/no_violence/e-vaw/data/pdf/';

/** 年度ごとの解析結果 [{year, result}] から values.json の行を作る。全国の行は公表値と照合する。 */
export function buildRows(parsedByYear) {
  const byName = new Map(PREFECTURES.map((p) => [p.prefName, p]));
  const rows = [];
  for (const { year, result } of parsedByYear) {
    assert.deepEqual([result.national.centers, result.national.total], SOURCES[year].national, `${year}: 全国の行が公表値と違う`);
    for (const p of result.prefectures) {
      const pref = byName.get(p.prefName);
      assert.ok(pref, `県が見つからない: ${p.prefName}`);
      rows.push({ areaCode: pref.prefCode, areaName: p.prefName, yearCode: String(year), yearName: `${year}年度`, value: p.consultations, unit: '件' });
    }
  }
  for (const year of new Set(rows.map((r) => r.yearCode))) {
    const ys = rows.filter((r) => r.yearCode === year).sort((a, b) => b.value - a.value);
    let rank = 0;
    ys.forEach((r, i) => { if (i === 0 || r.value !== ys[i - 1].value) rank = i + 1; r.rank = rank; });
  }
  return rows;
}

async function main() {
  const { values: o } = parseArgs({ options: { 'pdf-dir': { type: 'string' }, 'write-local': { type: 'boolean', default: false }, 'out-dir': { type: 'string', default: path.join(ROOT, '.local/r2') }, out: { type: 'string' } } });
  const scratch = o['pdf-dir'] ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'dv-consultations-'));
  try {
    await run(o, o['pdf-dir'] ?? scratch);
  } finally {
    if (scratch) fs.rmSync(scratch, { recursive: true, force: true });
  }
}

async function run(o, pdfDir) {
  const parsed = [];
  for (const [year, spec] of Object.entries(SOURCES)) {
    const file = path.join(pdfDir, spec.filename);
    if (!fs.existsSync(file)) {
      const res = await fetch(URL_BASE + spec.filename);
      assert.ok(res.ok, `${spec.filename}: HTTP ${res.status}`);
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    }
    const sha = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.equal(sha, spec.sha256, `${spec.filename}: SHA-256 が違う (${URL_BASE}${spec.filename} が更新されたか)`);
    parsed.push({ year: Number(year), result: parseDvConsultations(pdfToText(file), { fiscalYear: Number(year) }) });
  }
  const rows = buildRows(parsed);
  const { parseStatsValuesPayload } = require('../../../stats-r2/src/schemas.ts');
  const { buildRecipe } = require('../../../data-configs/src/recipe.ts');
  const { METRICS_REGISTRY } = require('../../../data-configs/src/registry.ts');
  const config = METRICS_REGISTRY[METRIC_KEY];
  assert.ok(config, `${METRIC_KEY} が registry に無い (npm run build:registry --workspace=@stats47/data-configs)`);
  const payload = parseStatsValuesPayload({ metricKey: METRIC_KEY, entityKind: 'prefecture', rows, meta: { generatedAt: new Date().toISOString(), rowCount: rows.length, areaCount: 47, yearRange: ['2022', '2024'], recipe: buildRecipe(config) } });
  const key = statsR2Key(METRIC_KEY, 'prefecture');
  console.log(JSON.stringify({ key, rows: rows.length, years: [2022, 2023, 2024], nationalChecked: true }));
  const content = JSON.stringify(payload);
  if (o['write-local']) {
    const dest = path.join(o['out-dir'], key);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
    console.log(`staged: ${dest}`);
  }
  if (o.out) {
    const report = { status: 'PASS', generatedAt: new Date().toISOString(), localStaged: o['write-local'], metrics: 1, files: [{ key, sha256: createHash('sha256').update(content).digest('hex') }] };
    const dest = path.resolve(ROOT, o.out);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, JSON.stringify(report, null, 2));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
