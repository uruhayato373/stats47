import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import { parseSheet, TOP_LIMIT } from "../../../../../.claude/scripts/data/fetch-agri-output-top-items.mjs";

const require = createRequire(import.meta.url);
const ExcelJS = require("exceljs");
const { PREFECTURES } = require("../../../../area/mirror/prefectures.cjs");

/** 公表の Excel と同じ並び (1 県 3 列) の表を作る */
function sheetOf(mutate = () => {}) {
  const sheet = new ExcelJS.Workbook().addWorksheet("県別");
  sheet.getCell(4, 1).value = "(ｳ) 都道府県別";
  PREFECTURES.forEach((pref, i) => {
    const col = 2 + i * 3;
    for (let c = col; c < col + 3; c += 1) sheet.getCell(6, c).value = pref.prefName.replace(/[都府県]$/, "");
    ["農産物", "産出額", "構成比"].forEach((label, k) => { sheet.getCell(7, col + k).value = label; });
    sheet.getCell(8, col + 1).value = "億円";
    sheet.getCell(9, col).value = "農業産出額";
    sheet.getCell(9, col + 1).value = 1000;
    for (let r = 0; r < TOP_LIMIT; r += 1) {
      sheet.getCell(11 + r, col).value = `品目${r + 1}`;
      sheet.getCell(11 + r, col + 1).value = 100 - r;
    }
  });
  mutate(sheet);
  return sheet;
}

test("47 県の上位 10 品目を、県コードと対応づけて読む", () => {
  const rows = parseSheet(sheetOf());
  assert.equal(rows.length, 47);
  assert.deepEqual(rows[12], { areaCode: "13000", total: 1000, items: rows[0].items });
  assert.deepEqual(rows[0].items[0], { name: "品目1", value: 100 });
});

test("公表の表の形が変わったら、取り込まずに止まる", () => {
  assert.throws(() => parseSheet(sheetOf((s) => { s.getCell(8, 3).value = "百万円"; })));
  assert.throws(() => parseSheet(sheetOf((s) => { s.getCell(12, 3).value = "x"; })), /2 位が読めない/);
  assert.throws(() => parseSheet(sheetOf((s) => { s.getCell(12, 3).value = 500; })), /並び順と合わない/);
  assert.throws(() => parseSheet(sheetOf((s) => { s.getCell(6, 2).value = "不明"; })));
});
