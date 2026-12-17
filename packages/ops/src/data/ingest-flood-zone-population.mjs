#!/usr/bin/env node
/**
 * 公開中の地域分析 population-flood-risk の県別の集計から、ランキングの指標 flood-zone-population-share を作る。
 * 区域と人口の重ね合わせは地域分析の生成側が持ち、ここでは割合だけを計算する (定義を 2 か所に置かない)。
 *
 * 手元: node --import tsx packages/ops/src/data/ingest-flood-zone-population.mjs [--write-local] --out <report>
 * CI:   external-metric-ingest.yml (ingest: flood-zone-population)。このスクリプトは R2 を読むだけ。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES, to2DigitPrefCode } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { ROOT, sha256, writeJson } from '../open-data/lib/contracts.mjs';
import { writeStatsValues } from './lib/stats-values-writer.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

export const METRIC_KEY = 'flood-zone-population-share';
const SLUG = 'population-flood-risk';
const YEAR = '2020';

/** 県別の途中の値から割合を作る。公開中の県集計 (小数第 1 位) と合わない県・欠けた県があれば書かない。 */
export function buildFloodZoneRows({ item, details }) {
  assert.equal(item?.slug, SLUG, 'analysis slug mismatch');
  const published = new Map(item.rows.map((row) => [row.areaCode, row.values.floodExposureShare2020]));
  const rows = PREFECTURES.map(({ prefCode: areaCode, prefName: areaName }) => {
    const detail = details.get(areaCode);
    assert.equal(detail?.slug, SLUG, `${areaName}: missing prefecture detail`);
    assert.equal(detail.areaCode, areaCode, `${areaName}: areaCode mismatch`);
    assert.equal(detail.generatedAt, item.generatedAt, `${areaName}: detail and item are from different builds`);
    const { exposedPopulation2020, population2020 } = detail.summary;
    assert.ok(population2020 > 0 && exposedPopulation2020 >= 0 && exposedPopulation2020 <= population2020, `${areaName}: invalid population`);
    const share = (exposedPopulation2020 / population2020) * 100;
    assert.ok(Math.abs(share - published.get(areaCode)) <= 0.0500001, `${areaName}: ${share} does not match the published ${published.get(areaCode)}`);
    return { areaCode, areaName, yearCode: YEAR, value: Number(share.toFixed(3)) };
  });
  assert.equal(rows.length, published.size, 'prefecture count mismatch');
  return rows;
}

export async function ingestFloodZonePopulation({ config, readPublic, root = ROOT, writeLocal = false, out, now = () => new Date().toISOString() }) {
  assert.deepEqual(config?.years, { from: Number(YEAR), to: Number(YEAR) }, 'config.years mismatch');
  const item = await readPublic(`app/geo/${SLUG}/item.json`);
  const details = new Map();
  for (const { prefCode } of PREFECTURES) {
    details.set(prefCode, await readPublic(`app/geo/${SLUG}/pref/${to2DigitPrefCode(prefCode)}.json`));
  }
  const rows = buildFloodZoneRows({ item, details });
  const generatedAt = now();
  const key = statsR2Key(METRIC_KEY, 'prefecture');
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'flood-zone-population-'));
  try {
    const { outPath } = writeStatsValues({ metricKey: METRIC_KEY, unit: config.unit, rows,
      yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir: scratch });
    const payload = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    parseStatsValuesPayload(payload);
    const target = path.join(writeLocal ? path.join(root, '.local/r2') : scratch, key);
    writeJson(target, payload);
    const report = { status: 'PASS', generatedAt, localStaged: writeLocal, metrics: 1, rows: rows.length, years: [YEAR, YEAR],
      analysisGeneratedAt: item.generatedAt, files: [{ key, sha256: sha256(fs.readFileSync(target)) }] };
    if (out) writeJson(path.resolve(root, out), report);
    return { ...report, payload };
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    'write-local': { type: 'boolean', default: false }, out: { type: 'string' },
  } });
  const { METRICS_REGISTRY } = requireTs('../../../data-configs/src/registry.ts', import.meta.url);
  const origin = process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN;
  const readPublic = async (key) => {
    const response = await fetch(`${origin}/${key}`, { signal: AbortSignal.timeout(60000) });
    assert.ok(response.ok, `Public geo analysis HTTP ${response.status}: ${key}`);
    return response.json();
  };
  const report = await ingestFloodZonePopulation({ config: METRICS_REGISTRY[METRIC_KEY], readPublic, writeLocal: options['write-local'], out: options.out });
  const ranked = [...report.payload.rows].sort((a, b) => a.rank - b.rank);
  const show = (r) => `${r.rank} ${r.areaName} ${r.value}`;
  console.log(JSON.stringify({ status: report.status, rows: report.rows, localStaged: report.localStaged,
    top: ranked.slice(0, 5).map(show), bottom: ranked.slice(-5).map(show) }));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
