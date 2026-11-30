#!/usr/bin/env node
/**
 * 道路統計年報の都道府県別の表と、公開中の道路 10 指標 (社会・人口統計体系) の値を同じ時点で照らす。何も書かない。
 *
 * 年報 N 年版は N-1 年 3 月 31 日現在で、社会・人口統計体系の年度 N-1 に対応する。取得元を年報へ差し替える・年報の年を
 * 足す前に、この照合で差が 0 であることを確かめる (DATA-ROAD-LENGTH-SOURCE-01)。公開値は 0.1km 単位なので 0.05km まで一致とみなす。
 *
 * 使い方: node --import tsx packages/ops/src/open-data/compare-road-annual-report.mjs --edition 2024
 */
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { parseRoadTable } from './lib/parse-road-annual-report.mjs';

const TABLES = {
  15: '合計', 16: '高速自動車国道', 17: '一般道路', 19: '一般国道', 23: '主要地方道', 24: '一般都道府県道', 25: '市町村道',
};
/** 指標ごとの、値を作る表と列。tables の複数指定は和。 */
export const ROAD_METRICS = {
  'road-total-length-with-expressway': { tables: [15], field: 'length' },
  'road-total-length': { tables: [17], field: 'length' },
  'road-expressway-length': { tables: [16], field: 'length' },
  'road-national-route-length': { tables: [19], field: 'length' },
  'road-prefectural-route-length': { tables: [23], field: 'length' },
  'road-general-prefectural-length': { tables: [24], field: 'length' },
  'road-municipal-length': { tables: [25], field: 'length' },
  'paved-road-total-length': { tables: [17], field: 'paved' },
  'paved-road-main-length': { tables: [19, 23, 24], field: 'paved' },
  'paved-road-municipal-length': { tables: [25], field: 'paved' },
};
const TOLERANCE_KM = 0.05;

export const tableUrl = (edition, table) => `https://www.mlit.go.jp/road/ir/ir-data/tokei-nen/${edition}/xlsx/d_genkyou${table}.xlsx`;

/** 年報の表 (m) から指標の値 (km) を作る。 */
export function roadValues(parsed, { tables, field }) {
  return new Map(parsed[tables[0]].map(({ areaCode }) => [areaCode,
    tables.reduce((sum, table) => sum + parsed[table].find((r) => r.areaCode === areaCode)[field], 0) / 1000]));
}

export function compareRoadValues(published, values, year) {
  const rows = published.rows.filter((r) => r.yearCode === year);
  assert.equal(rows.length, values.size, `${published.metricKey} ${year}: published ${rows.length} rows`);
  const differences = rows.filter((r) => Math.abs(r.value - values.get(r.areaCode)) > TOLERANCE_KM + 1e-9)
    .map((r) => ({ areaName: r.areaName, published: r.value, report: Math.round(values.get(r.areaCode) * 1000) / 1000 }));
  return { compared: rows.length, differences };
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  assert.ok(response.ok, `HTTP ${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: { edition: { type: 'string' } } });
  assert.match(options.edition ?? '', /^\d{4}$/, '--edition <年版 (西暦)> required');
  const year = String(Number(options.edition) - 1);
  const parsed = {};
  for (const [table, title] of Object.entries(TABLES)) {
    parsed[table] = await parseRoadTable(await download(tableUrl(options.edition, table)), { sheet: `表${table}`, title });
  }
  const results = [];
  for (const [metricKey, definition] of Object.entries(ROAD_METRICS)) {
    const published = JSON.parse(String(await download(`${R2_PUBLIC_ORIGIN}/${statsR2Key(metricKey, 'prefecture')}`)));
    results.push({ metricKey, ...compareRoadValues(published, roadValues(parsed, definition), year) });
  }
  for (const { metricKey, compared, differences } of results) {
    console.log(`${metricKey}: ${year} ${compared - differences.length}/${compared} 一致`
      + (differences.length ? ` 差: ${differences.map((d) => `${d.areaName} 公開${d.published}/年報${d.report}`).join(', ')}` : ''));
  }
  return results;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
