#!/usr/bin/env node
/**
 * 気象庁「震度データベース」の検索 API から earthquake-count-seismic-intensity-1-plus の観測値
 * (都道府県内の震度観測点のどれかで震度1以上を観測した地震の、年ごとの回数) を作る。
 * データベースは後から直されることがあるので原典を SHA-256 で固定せず、応答が問い合わせと合うこと
 * (観測した県・震度・年・震度別の和) を確かめる。47 県 × 指標定義の全年がそろわなければ何も書かない。
 *
 *   node --import tsx packages/ops/src/open-data/ingest-jma-seismic-count.mjs [--write-local | --stage-dir <dir>] [--out <report.json>]
 * R2 へは書かない。--out は external-metric-ingest.yml が読む報告 (上げるキーと中身の SHA-256)。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleepFor } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { loadMetricConfig } from './ingest-source-files.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

export const METRIC_KEY = 'earthquake-count-seismic-intensity-1-plus';
export const API_URL = 'https://www.data.jma.go.jp/eqdb/data/shindo/api/';
/** 相手のサーバーへ続けて投げないための間隔 (ミリ秒) */
export const REQUEST_INTERVAL_MS = 1000;
/** 気象庁の画面の都道府県番号。PREFECTURES (JIS の順) と同じ並び。山口県が 70 */
export const JMA_PREFECTURE_CODES = [
  10, 20, 21, 22, 23, 24, 25, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46,
  50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 70, 60, 61, 62, 63, 71, 72, 73, 74, 75, 76, 77, 80,
].map(String);
/** 震度1〜7。A〜D は震度5弱・5強・6弱・6強 */
const INTENSITY_FIELDS = ['S1', 'S2', 'S3', 'S4', 'SA', 'SB', 'SC', 'SD', 'S7'];

export function buildQuery(code, from, to) {
  const fields = [
    ['mode', 'search'], ['dateTimeF[]', `${from}-01-01`], ['dateTimeF[]', '00:00'], ['dateTimeT[]', `${to}-12-31`], ['dateTimeT[]', '23:59'],
    ['mag[]', '0.0'], ['mag[]', '9.9'], ['dep[]', '000'], ['dep[]', '999'], ['epi[]', '99'], ['pref[]', code], ['city[]', '99'], ['station[]', '99'],
    ['obsInt', '1'], ['maxInt', '1'], ['additionalC', 'true'], ['Sort', 'S0'], ['Comp', 'C3'], ['seisCount', 'true'], ['observed', 'false'],
  ];
  const form = new FormData();
  for (const [name, value] of fields) form.append(name, value);
  return form;
}

/** 応答を年 → 回数にする。問い合わせと違う応答・欠けた年・震度別の和と合計の不一致は落とす。 */
export function parseResponse(body, code, from, to) {
  const echo = (body.str ?? []).join(' ');
  assert.ok(echo.includes(`${code} で 震度１以上`), `pref ${code}: 応答の検索条件が違う (${echo})`);
  const counts = new Map();
  for (const row of body.res ?? []) {
    if (row.lb === '合計') continue;
    const year = Number(/^(\d{4})年$/.exec(row.lb)?.[1]);
    assert.ok(year >= from && year <= to && !counts.has(year), `pref ${code}: 年の行が違う (${row.lb})`);
    assert.equal(INTENSITY_FIELDS.reduce((s, f) => s + row[f], 0), row.SS, `pref ${code} ${year}: 震度別の和と合計が違う`);
    counts.set(year, row.SS);
  }
  assert.equal(counts.size, to - from + 1, `pref ${code}: ${from}〜${to} 年の ${to - from + 1} 年分が要る (${counts.size} 年分)`);
  return counts;
}

/** 47 県を間隔を空けて順に取り、指標の行にする。1 県でも欠ければ例外になり、行は返らない。 */
export async function fetchRows({ from, to, fetchFn = fetch, sleep = sleepFor, apiUrl = API_URL }) {
  const rows = [];
  for (const [i, code] of JMA_PREFECTURE_CODES.entries()) {
    if (i > 0) await sleep(REQUEST_INTERVAL_MS);
    const res = await fetchFn(apiUrl, { method: 'POST', body: buildQuery(code, from, to), signal: AbortSignal.timeout(60000) });
    assert.ok(res.ok, `pref ${code}: HTTP ${res.status}`);
    for (const [year, value] of parseResponse(await res.json(), code, from, to)) {
      rows.push({ areaName: PREFECTURES[i].prefName, yearCode: String(year), value });
    }
  }
  assert.equal(rows.length, PREFECTURES.length * (to - from + 1), '47 県 × 全年がそろわない');
  return rows;
}

export async function ingest({ root = ROOT, writeLocal = false, stageDir, out, fetchFn, sleep, loadConfig = loadMetricConfig }) {
  assert.ok(writeLocal || stageDir, 'pass --write-local or --stage-dir');
  const config = loadConfig(METRIC_KEY, root);
  const { from, to } = config.years;
  const rows = await fetchRows({ from, to, ...(fetchFn && { fetchFn }), ...(sleep && { sleep }) });
  const outDir = stageDir ? path.resolve(stageDir) : path.join(root, '.local/r2/app/stats');
  const { outPath } = writeStatsValues({ metricKey: METRIC_KEY, unit: config.unit, rows, yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir });
  const content = fs.readFileSync(outPath);
  parseStatsValuesPayload(JSON.parse(String(content)));
  const report = { status: 'PASS', generatedAt: new Date().toISOString(), localStaged: Boolean(writeLocal), metrics: 1, rows: rows.length,
    checks: { prefectures: PREFECTURES.length, years: [from, to] },
    files: [{ key: statsR2Key(METRIC_KEY, 'prefecture'), sha256: sha256(content), path: outPath, rows: rows.length }] };
  if (out) writeJson(path.resolve(root, out), report);
  return report;
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    'write-local': { type: 'boolean', default: false }, 'stage-dir': { type: 'string' }, out: { type: 'string' },
  } });
  const report = await ingest({ writeLocal: options['write-local'], stageDir: options['stage-dir'], out: options.out });
  console.log(JSON.stringify({ status: report.status, rows: report.rows }));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
