#!/usr/bin/env node
/**
 * 水害統計の 2015 年以降の「表－２ 都道府県別水害被害」を e-Stat から取得して検査し、水害 9 指標の年ごとの全国値と
 * 値が 0 の県の数を出す。何も書かない (DATA-FLOOD-STATS-FILES-01。取り込むかを決める前の確認)。
 *
 * 使い方: node --import tsx packages/ops/src/open-data/check-flood-table2.mjs
 */
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { parseFloodTable2 } from './lib/parse-flood-table2.mjs';

/** 年 (調査年) → 表－２の Excel の statInfId (2026-11-30 に各年の一覧ページで確認)。 */
export const FLOOD_TABLE2_FILES = {
  2015: '000032224555', 2016: '000032224663', 2017: '000032224439', 2018: '000032223718', 2019: '000032222660',
  2020: '000032217684', 2021: '000040171169', 2022: '000040197777', 2023: '000040302337',
};
export const floodFileUrl = (statInfId) => `https://www.e-stat.go.jp/stat-search/file-download?statInfId=${statInfId}&fileKind=0`;

export async function main() {
  for (const [year, statInfId] of Object.entries(FLOOD_TABLE2_FILES)) {
    const response = await fetch(floodFileUrl(statInfId), { signal: AbortSignal.timeout(120000) });
    assert.ok(response.ok, `${year}: HTTP ${response.status}`);
    const values = await parseFloodTable2(Buffer.from(await response.arrayBuffer()));
    console.log(`${year}: ${Object.entries(values).map(([key, rows]) => `${key.replace('flood-', '')}=`
      + `${Math.round(rows.reduce((s, r) => s + r.value, 0))}(0の県${rows.filter((r) => r.value === 0).length})`).join(' ')}`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
