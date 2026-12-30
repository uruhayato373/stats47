/**
 * 農林水産省「生産農業所得統計」の県別の Excel (1 県 3 列) から、県ごとの上位 10 品目を読む。
 * 取得と台帳への書き込みは .claude/scripts/data/fetch-agri-output-top-items.mjs が持つ。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { PREFECTURES } = createRequire(import.meta.url)("../../../area/mirror/prefectures.cjs");

export const TOP_LIMIT = 10;
const HEADER_ROW = 6;
const TOTAL_ROW = 9;
const FIRST_ITEM_ROW = 11;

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
