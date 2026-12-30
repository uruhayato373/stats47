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
import { parseArgs } from "node:util";

import { datasetPath } from "../../../config/datasets.mjs";
import { parseSheet, TOP_LIMIT } from "../../../packages/ops/src/data/agri-output-top-items.mjs";

const require = createRequire(import.meta.url);

const SOURCE = {
  name: "農林水産省「生産農業所得統計」",
  url: "https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040426679&fileKind=0",
  table: "(3) 分析指標 イ 農産物産出額の順位と構成比 (ｳ) 都道府県別",
  year: "2024",
  accessedAt: "2026-12-30",
  sha256: "d1890a718247592fc95daccc771975ff06988bdd92a9c08ffc42949d4eb2c89f",
};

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

await main();
