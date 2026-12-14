#!/usr/bin/env node
/**
 * 水害統計調査 (国土交通省) の 9 指標 (flood-*) に、2015〜2023 年の都道府県別の値を足す。
 *
 * e-Stat のデータベース (statsDataId 0003155647) は 2014 年で止まっている。2015 年以降は e-Stat の「ファイル」に
 * 年ごとの Excel「都道府県別水害被害 (表-2)」が公表されているので、そこから取る (指標の取得元は external・manual)。
 *
 * - 2014 年以前は公開中の値 (e-Stat データベース由来) を 1 行も変えずに残す。値が無い県 (null) もそのまま残す。
 * - 2015〜2023 年は表-2 の 47 県の値。空欄・「-」・数値でないセルがあれば 0 で埋めずに止まる。
 * - 原典の Excel は SHA-256 を固定している。e-Stat が差し替えたら止まるので、中身を確かめて下の FILES を直す。
 * - 列の取り違えを防ぐため、見出しの語・単位・「全国」行と 47 県の合計の一致を毎回検査する。
 * - 被害額は当年価格 (名目) で、百万円未満を四捨五入して整数にする (e-Stat データベースの 2014 年以前と同じ精度。
 *   2014 年の 47 県で突き合わせて確認済み)。
 *
 * 手元: node --import tsx packages/ops/src/data/ingest-flood-statistics.mjs --stage-dir <作業用ディレクトリ> --out <報告の JSON>
 *       原典を手元に置いたとき: --local-source <t2_<年>.xlsx を置いたディレクトリ>
 * CI:   external-metric-ingest.yml (ingest: flood-statistics)。このスクリプトは R2 を読むだけで、書くのは CI の push 工程。
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { FLOOD_TABLE2_FILES, floodFileUrl } from '../open-data/check-flood-table2.mjs';
import { FLOOD_COLUMNS, parseFloodTable2 } from '../open-data/lib/parse-flood-table2.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

/** この年までは公開中の値 (e-Stat データベース) を残し、この年より後をファイルから足す */
export const LEGACY_LAST_YEAR = 2014;

/** 年ごとの「都道府県別水害被害 (表-2)」。e-Stat 統計コード 00600590 の各年のファイル (statInfId は check-flood-table2.mjs と共通)。 */
export const FILES = [
  { year: 2015, statInfId: FLOOD_TABLE2_FILES[2015], sha256: '3d934aad08cf43688f49ec61b8a8620c7a5b8db6defa7b794df748e75e51da05' },
  { year: 2016, statInfId: FLOOD_TABLE2_FILES[2016], sha256: '19132bc3286b425454d3de43e7ed2fe700b84eafaf7ba8abbc37151b9d8ae3fd' },
  { year: 2017, statInfId: FLOOD_TABLE2_FILES[2017], sha256: 'b8a09e068f06295da3ebb7bdf2c96c61ff21115b7424a86e16bbfb7fbc1cc139' },
  { year: 2018, statInfId: FLOOD_TABLE2_FILES[2018], sha256: 'd7c8af2e1b1e69e143c37289f87316297585a8e2888b6e91b25079e7d4f1ea08' },
  { year: 2019, statInfId: FLOOD_TABLE2_FILES[2019], sha256: '6d0fbd0cb1c03b9446f1cacaf7b2483f1886c78ef6eecc7b81b12f3619f68cbd' },
  { year: 2020, statInfId: FLOOD_TABLE2_FILES[2020], sha256: 'a2b3a31b625209ee35ad847bb7cf2241ddb5a69a258755991a6ef47a8a2c511a' },
  { year: 2021, statInfId: FLOOD_TABLE2_FILES[2021], sha256: 'ec1c3d744dff934b028faa6674073df0d81915c3c9370a8e3798386322880fb9' },
  { year: 2022, statInfId: FLOOD_TABLE2_FILES[2022], sha256: '87063859033e15593c5a6fedfeb8001c06cca2220165f9a3f397995838bbdda6' },
  { year: 2023, statInfId: FLOOD_TABLE2_FILES[2023], sha256: '5351835d49eab0e3e05c345fbd061be0b431e75c687da0b98c4391921ea94052' },
];

/** 人・延数の指標 (原典に小数があれば止める)。ほかは被害額 (百万円・当年価格) */
const COUNT_KEYS = new Set(['flood-deaths', 'flood-casualties-total', 'flood-affected-rivers', 'flood-affected-municipalities']);
export const METRIC_KEYS = Object.keys(FLOOD_COLUMNS);

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * 表-2 の Excel を読む。見出し・単位・47 県・全国の行との合計の一致と、空欄・文字のセルの拒否は
 * 共通の読み取り (open-data/lib/parse-flood-table2.mjs) が行う。ここでは指標ごとの Map にし、人・延数の小数を止める。
 */
export async function parseTable2(bytes, { year }) {
  const values = await parseFloodTable2(bytes);
  return Object.fromEntries(Object.entries(values).map(([key, rows]) => {
    if (COUNT_KEYS.has(key)) for (const r of rows) assert.ok(Number.isInteger(r.value), `${year} ${key} ${r.areaName}: 整数ではありません「${r.value}」`);
    return [key, new Map(rows.map((r) => [r.areaName, r.value]))];
  }));
}

/** 同じ値は同じ順位 (value 降順・年ごと)。stats-values-writer と同じ規則。 */
export function rankByValue(rows) {
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  const rank = new Map();
  sorted.forEach((r, i) => rank.set(r.areaName, i > 0 && r.value === sorted[i - 1].value ? rank.get(sorted[i - 1].areaName) : i + 1));
  return rank;
}

/**
 * 公開中の values.json の 2014 年以前の行をそのまま残し、2015 年以降の行を足した payload を作る。
 * 返す diff は R2 の現状との差 (2014 年以前の行が 1 件でも変わる・消えるときは止まる)。
 */
export function mergeWithPublished({ config, published, newValues, generatedAt, recipe }) {
  assert.equal(published?.metricKey, config.key, 'published metricKey mismatch');
  const legacy = published.rows.filter((r) => Number(r.yearCode) <= LEGACY_LAST_YEAR);
  assert.ok(legacy.length > 0, `${config.key}: 公開中の ${LEGACY_LAST_YEAR} 年以前の値がありません`);
  const rows = [...legacy];
  for (const year of [...newValues.keys()].sort()) {
    const values = newValues.get(year);
    const list = PREFECTURES.map((p) => ({ areaName: p.prefName, areaCode: p.prefCode, value: Math.round(values.get(p.prefName)) }));
    const rank = rankByValue(list);
    for (const r of list) {
      rows.push({ areaCode: r.areaCode, areaName: r.areaName, yearCode: String(year), yearName: `${year}年度`, value: r.value, unit: config.unit, rank: rank.get(r.areaName) });
    }
  }
  const years = [...new Set(rows.map((r) => r.yearCode))].sort();
  const payload = {
    metricKey: config.key,
    entityKind: 'prefecture',
    rows,
    meta: { rowCount: rows.length, yearRange: [years[0], years[years.length - 1]], areaCount: new Set(rows.map((r) => r.areaCode)).size, generatedAt, recipe },
  };
  const id = (r) => `${r.yearCode}:${r.areaCode}`;
  const before = new Map(published.rows.map((r) => [id(r), r]));
  const after = new Map(rows.map((r) => [id(r), r]));
  const diff = { published: published.rows.length, preserved: legacy.length, added: 0, changed: 0, removed: 0 };
  for (const [k, r] of after) {
    if (!before.has(k)) diff.added++;
    else if (JSON.stringify(before.get(k)) !== JSON.stringify(r)) diff.changed++;
  }
  for (const [k, r] of before) if (!after.has(k) && Number(r.yearCode) <= LEGACY_LAST_YEAR) diff.removed++;
  const legacyChanged = [...before].filter(([k, r]) => Number(r.yearCode) <= LEGACY_LAST_YEAR && JSON.stringify(after.get(k)) !== JSON.stringify(r));
  assert.equal(legacyChanged.length, 0, `${config.key}: ${LEGACY_LAST_YEAR} 年以前の公開値が ${legacyChanged.length} 件変わります`);
  const preservedNullRows = legacy.filter((r) => r.value === null).length;
  return { payload, diff, preservedNullRows };
}

async function loadSource({ year, statInfId, sha256: expected }, localSource) {
  let bytes;
  if (localSource) bytes = fs.readFileSync(path.join(localSource, `t2_${year}.xlsx`));
  else {
    const response = await fetch(floodFileUrl(statInfId), { signal: AbortSignal.timeout(120000) });
    assert.ok(response.ok, `${year}: e-Stat HTTP ${response.status}`);
    bytes = Buffer.from(await response.arrayBuffer());
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  assert.equal(sha256(bytes), expected, `${year}: 原典の Excel が固定した SHA-256 と違います (e-Stat が差し替えた可能性。中身を確かめて FILES を直す)`);
  return bytes;
}

export async function ingestFloodStatistics({ configs, root = ROOT, localSource, stageDir, out, readPublic, now = () => new Date().toISOString() }) {
  const generatedAt = now();
  const parsed = new Map();
  for (const file of FILES) {
    const bytes = await loadSource(file, localSource);
    parsed.set(file.year, await parseTable2(bytes, { year: file.year }));
  }
  const files = [];
  const diffs = {};
  for (const key of METRIC_KEYS) {
    const config = configs[key];
    assert.ok(config, `${key}: 指標定義がありません (npm run build:registry --workspace=@stats47/data-configs)`);
    assert.equal(config.source.kind, 'external', `${key}: 取得元が external ではありません`);
    const newValues = new Map(FILES.map((f) => [f.year, parsed.get(f.year)[key]]));
    const publishedKey = statsR2Key(key, 'prefecture');
    const published = parseStatsValuesPayload(JSON.parse(String(await readPublic(publishedKey))));
    const { payload, diff, preservedNullRows } = mergeWithPublished({ config, published, newValues, generatedAt, recipe: buildRecipe(config) });
    const years = [...new Set(payload.rows.map((r) => Number(r.yearCode)))].sort((a, b) => a - b);
    const declared = config.years.years;
    assert.deepEqual(years, declared, `${key}: 指標定義の years と作った年が違います`);
    parseStatsValuesPayload(JSON.parse(JSON.stringify(payload)));
    const bytes = Buffer.from(JSON.stringify(payload));
    if (stageDir) {
      const target = path.join(stageDir, publishedKey);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes);
    }
    files.push({ key: publishedKey, sha256: sha256(bytes), preservedNullRows });
    diffs[key] = diff;
  }
  const report = {
    status: 'PASS', generatedAt, localStaged: Boolean(stageDir), metrics: METRIC_KEYS.length,
    years: [String(FILES[0].year), String(FILES.at(-1).year)], files, diff: diffs,
    sources: FILES.map(({ year, statInfId, sha256: hash }) => ({ year, statInfId, sha256: hash })),
  };
  if (out) {
    const outPath = path.resolve(root, out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`);
  }
  return report;
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    'stage-dir': { type: 'string' }, 'write-local': { type: 'boolean', default: false }, 'local-source': { type: 'string' }, out: { type: 'string' },
  } });
  const { METRICS_REGISTRY } = requireTs('../../../data-configs/src/registry.ts', import.meta.url);
  const stageDir = options['stage-dir'] ? path.resolve(options['stage-dir']) : options['write-local'] ? path.join(ROOT, '.local/r2') : undefined;
  const origin = process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN;
  const readPublic = async (key) => {
    const response = await fetch(`${origin}/${key}`, { signal: AbortSignal.timeout(60000) });
    assert.ok(response.ok, `Public values HTTP ${response.status}: ${key}`);
    return Buffer.from(await response.arrayBuffer());
  };
  const report = await ingestFloodStatistics({ configs: METRICS_REGISTRY, localSource: options['local-source'] && path.resolve(options['local-source']),
    stageDir, out: options.out, readPublic });
  console.log(JSON.stringify({ status: report.status, metrics: report.metrics, years: report.years, localStaged: report.localStaged, diff: report.diff }));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
