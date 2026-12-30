#!/usr/bin/env node
/**
 * 農林水産省「生産農業所得統計」の Excel から、県ごとの農産物産出額の上位 10 品目を台帳
 * `areas.agri-output-top` (data/areas/agri-output-top.json) に書く。
 *
 * 新しい年が出たら SOURCE の表・年・sha256 を差し替えて実行する。
 *   node .claude/scripts/data/fetch-agri-output-top-items.mjs [--file <取得済みの Excel>] [--write]
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { datasetPath } from "../../../config/datasets.mjs";

const require = createRequire(import.meta.url);
const { PREFECTURES } = require("../../../packages/area/mirror/prefectures.cjs");

export const TOP_LIMIT = 10;
const HEADER_ROW = 6;
const TOTAL_ROW = 9;
const FIRST_ITEM_ROW = 11;
const SOURCE = {
  name: "農林水産省「生産農業所得統計」",
  url: "https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040426679&fileKind=0",
  table: "(3) 分析指標 イ 農産物産出額の順位と構成比 (ｳ) 都道府県別",
  year: "2024",
  accessedAt: "2026-12-30",
  sha256: "d1890a718247592fc95daccc771975ff06988bdd92a9c08ffc42949d4eb2c89f",
};

const cellText = (cell) => String(cell.value?.richText?.map((t) => t.text).join("") ?? cell.value?.result ?? cell.value ?? "").trim();

/** 1 県 3 列 (農産物・産出額・構成比) の並びから、県ごとの合計と上位品目を取り出す */
export function parseSheet(sheet) {
  assert.match(cellText(sheet.getRow(4).getCell(1)), /都道府県別/);
  const shortNames = new Map(PREFECTURES.map((p) => [p.prefName.replace(/[都府県]$/, ""), p]));
  const byCode = new Map();
  for (let col = 2; col <= sheet.columnCount; col += 1) {
    const pref = shortNames.get(cellText(sheet.getRow(HEADER_ROW).getCell(col)));
    if (!pref || cellText(sheet.getRow(HEADER_ROW + 1).getCell(col)) !== "農産物") continue;
    assert.equal(cellText(sheet.getRow(HEADER_ROW + 1).getCell(col + 1)), "産出額");
    assert.equal(cellText(sheet.getRow(HEADER_ROW + 2).getCell(col + 1)), "億円");
    assert.equal(cellText(sheet.getRow(TOTAL_ROW).getCell(col)), "農業産出額");
    const total = Number(cellText(sheet.getRow(TOTAL_ROW).getCell(col + 1)));
    const items = [];
    for (let i = 0; i < TOP_LIMIT; i += 1) {
      const row = sheet.getRow(FIRST_ITEM_ROW + i);
      const name = cellText(row.getCell(col));
      const value = Number(cellText(row.getCell(col + 1)));
      assert.ok(name && Number.isFinite(value) && value > 0, `${pref.prefName} の ${i + 1} 位が読めない`);
      if (i > 0) assert.ok(value <= items[i - 1].value, `${pref.prefName} の ${i + 1} 位が並び順と合わない`);
      items.push({ name, value });
    }
    assert.ok(items.reduce((sum, item) => sum + item.value, 0) <= total + TOP_LIMIT, `${pref.prefName} の品目の合計が総額を超える`);
    assert.ok(!byCode.has(pref.prefCode), `${pref.prefName} が 2 回出る`);
    byCode.set(pref.prefCode, { areaCode: pref.prefCode, total, items });
  }
  assert.equal(byCode.size, 47);
  return PREFECTURES.map((p) => byCode.get(p.prefCode));
}

async function main() {
  const { values } = parseArgs({ options: { file: { type: "string" }, write: { type: "boolean", default: false } } });
  const bytes = values.file ? await readFile(values.file) : Buffer.from(await (await fetch(SOURCE.url)).arrayBuffer());
  assert.equal(createHash("sha256").update(bytes).digest("hex"), SOURCE.sha256, "公表ファイルが確認済みの版と違う");
  const ExcelJS = require("exceljs");
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes);
  const prefectures = parseSheet(workbook.worksheets[0]);
  if (values.write) {
    await writeFile(datasetPath("areas.agri-output-top"), `${JSON.stringify({ source: SOURCE, unit: "億円", prefectures }, null, 2)}\n`);
  }
  console.log(`47 県・${prefectures.length * TOP_LIMIT} 品目${values.write ? "を書いた" : " (--write で書く)"}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
