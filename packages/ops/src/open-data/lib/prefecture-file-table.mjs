/**
 * e-Stat の表計算ファイル (.xls / .xlsx / .csv) から、都道府県が並ぶ表を見つけて「列の見出し → 47 県の値」にする。
 * 候補を調べるときと取り込むときに同じ計算を使う。取り込みは台帳に書いた見出しと、ここで組み立てた見出しが一致しなければ止まる。
 *
 * 列の見出しは、県の行より上の見出し行を上から順に「/」でつないだもの。結合セルは左の文字を右へ引き継ぐ。
 * 同じ県の並びが縦に何回も出る表 (男・女、平成16年・15年など) は block で区別する。
 */
import { parse } from 'csv-parse/sync';
import ExcelJS from 'exceljs';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { readXls, sheetToArray } from '../../data/lib/read-xls.mjs';
import { cellValue, shortName } from './parse-source-tables.mjs';

const MAX_ROWS = 20000;
/** 県の並びと認める県の数。一部の県だけの表 (漁業・繭など) も読む */
const MIN_PREFECTURES = 5;
const HEADER_ROWS = 14;
/** 1 つで地方になる県。地方の列にだけ名前を書く表がある */
const REGION_PREFECTURES = new Set(['01000', '47000']);
const REGION_ROWS = 10;
const MAX_HEADER_LENGTH = 60;
const NATIONAL = /^(全国|総数|総計|合計|計|都道府県計|都府県計)/;

const NAMES = new Map(PREFECTURES.flatMap((p) => [[p.prefName, p], [shortName(p.prefName), p]]));
const flat = (value) => String(value ?? '').normalize('NFKC').replace(/\s+/g, '');

/** 県名のセル。前の番号 (「01 北海道」「(1)北海道」) と後ろの注の記号は無視する。「京都市」「東京都区部」は県ではない */
export function prefectureOf(value) {
  if (typeof value !== 'string' || value.length > 20) return null;
  return NAMES.get(flat(value).replace(/^[\d.()]+/, '').replace(/[\d*※)]+$/, '')) ?? null;
}

/** 数値のセルは number、記号 (「-」「…」「x」など) は文字のまま、空は null */
export function numberOf(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const s = flat(value).replace(/,/g, '').replace(/^[△▲]/, '-');
  if (s === '') return null;
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s;
}

const isNumber = (value) => typeof numberOf(value) === 'number';

/** ファイルの全シートを { name, rows: 値の 2 次元配列 } にする */
export async function readSheets(buffer) {
  if (buffer.readUInt32BE(0) === 0xd0cf11e0) {
    return readXls(buffer).filter((s) => s.rows.size > 0).map((s) => ({ name: s.name, rows: sheetToArray(s).slice(0, MAX_ROWS) }));
  }
  if (buffer.subarray(0, 2).toString('latin1') === 'PK') {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    return workbook.worksheets.map((sheet) => ({
      name: sheet.name,
      rows: Array.from({ length: Math.min(sheet.rowCount, MAX_ROWS) }, (_, r) => {
        const row = sheet.getRow(r + 1);
        return Array.from({ length: row.cellCount }, (__, c) => cellValue(row.getCell(c + 1)));
      }),
    }));
  }
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(buffer); } catch { text = new TextDecoder('shift_jis', { fatal: true }).decode(buffer); }
  return [{ name: 'csv', rows: parse(text, { relax_column_count: true, relax_quotes: true }).slice(0, MAX_ROWS) }];
}

/** 県名が最も多く並ぶ列 (同数なら左) と、県ごとの行の一覧 */
function prefectureColumn(rows) {
  const columns = new Map();
  rows.forEach((row, r) => row.forEach((value, c) => {
    const pref = prefectureOf(value);
    if (!pref) return;
    if (!columns.has(c)) columns.set(c, new Map());
    const byPref = columns.get(c);
    byPref.set(pref.prefCode, [...(byPref.get(pref.prefCode) ?? []), r]);
  }));
  const found = [...columns].sort((a, b) => b[1].size - a[1].size || a[0] - b[0])[0];
  if (!found) return null;
  // 地方の列と県の列に分かれた表は、北海道と沖縄の名前だけが地方の列 (左) にある
  const [left, byPref] = found;
  const lines = [...byPref.values()].flat();
  const merged = new Map(byPref);
  for (let c = left - 1; c >= Math.max(0, left - 3); c -= 1) {
    for (const [code, list] of columns.get(c) ?? []) {
      const near = list.filter((r) => r >= Math.min(...lines) - REGION_ROWS && r <= Math.max(...lines) + REGION_ROWS);
      if (REGION_PREFECTURES.has(code) && !merged.has(code) && near.length > 0) merged.set(code, near);
    }
  }
  return [left, merged];
}

/** 同じ並びの繰り返しを分ける。地方と県の両方に出る「北海道」「沖縄」は、ほかの県の行の範囲に最も近い行を採る */
function splitBlocks(byPref) {
  const counts = new Map();
  for (const list of byPref.values()) counts.set(list.length, (counts.get(list.length) ?? 0) + 1);
  const size = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
  const regular = [...byPref].filter(([, list]) => list.length === size);
  return Array.from({ length: size }, (_, i) => {
    const inside = regular.map(([, list]) => list[i]);
    const middle = (Math.min(...inside) + Math.max(...inside)) / 2;
    return new Map([...byPref].map(([code, list]) => [code, list.length === size ? list[i]
      : [...list].sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0]]));
  });
}

function headerOf(rows, top, bottom, left, column) {
  const parts = [];
  for (let r = top; r < bottom; r += 1) {
    let c = column;
    while (c > left && flat(rows[r][c]) === '') c -= 1;
    const text = c > left && !isNumber(rows[r][c]) ? flat(rows[r][c]) : '';
    if (text !== '' && text.length < MAX_HEADER_LENGTH && parts.at(-1) !== text) parts.push(text);
  }
  return parts.join('/');
}

function tableOf(rows, transposed) {
  const found = prefectureColumn(rows);
  if (!found || found[1].size < MIN_PREFECTURES) return [];
  const [left, byPref] = found;
  let previousEnd = 0;
  return splitBlocks(byPref).map((prefRows, block) => {
    const lines = [...prefRows.values()];
    const first = Math.min(...lines); const last = Math.max(...lines);
    const label = (r) => flat(rows[r]?.[left]) || flat(rows[r]?.[left - 1]);
    const near = [...Array.from({ length: first - previousEnd }, (_, i) => first - 1 - i), ...Array.from({ length: 6 }, (_, i) => last + 1 + i)];
    const national = near.find((r) => NATIONAL.test(label(r))) ?? null;
    const bottom = national !== null && national < first ? national : first;
    // 2 つ目以降の並びは、自分の見出しが無ければ最初の並びの見出しを使う
    const headerBottom = block > 0 && bottom - previousEnd < 3 ? Math.min(...splitBlocks(byPref)[0].values()) : bottom;
    const top = Math.max(block > 0 && headerBottom === bottom ? previousEnd : 0, headerBottom - HEADER_ROWS);
    const width = Math.max(...lines.map((r) => rows[r].length));
    const columns = [];
    for (let c = left + 1; c < width; c += 1) {
      const values = new Map([...prefRows].map(([code, r]) => [code, numberOf(rows[r][c])]));
      if ([...values.values()].filter((v) => typeof v === 'number').length < MIN_PREFECTURES) continue;
      columns.push({ column: c, header: headerOf(rows, top, headerBottom, left, c), national: national === null ? null : numberOf(rows[national][c]), values });
    }
    const caption = rows.slice(Math.max(0, block > 0 ? previousEnd : 0), bottom).flat().map(flat).filter((t) => t !== '' && !/^[\d.,]+$/.test(t)).slice(0, 3);
    previousEnd = Math.max(last, national ?? 0) + 1;
    return { block, transposed, prefectures: prefRows.size, caption, columns };
  }).filter((table) => table.columns.length > 0);
}

const transpose = (rows) => Array.from({ length: Math.max(0, ...rows.map((r) => r.length)) }, (_, c) => rows.map((r) => r[c] ?? null));

/** シートの中の県の表を全部返す。県が横に並ぶ表は縦横を入れ替えて読む */
export function prefectureTables(rows) {
  const down = tableOf(rows, false);
  if (down.length > 0 || rows.length > 600) return down;
  return tableOf(transpose(rows), true);
}

const YEAR = /\((\d{4})\)$/;

/**
 * 1 県 1 枚の累年統計。左端の列に「平.9(1997)」の形の年が並ぶ。戻り値は県名と、列ごとの見出しと年 → 値。
 * 県名は年の行より上に、単独のセルで書いてある。
 */
export function yearSeriesTable(rows) {
  const yearOf = (row) => YEAR.exec(flat(row?.[0]))?.[1] ?? null;
  const first = rows.findIndex((row) => yearOf(row));
  if (first < 0) return null;
  const heads = rows.slice(0, first);
  const title = heads.findIndex((row) => prefectureOf(row[0]) || flat(row[0]) === '全国');
  if (title < 0) return null;
  const lines = rows.slice(first).filter((row) => yearOf(row));
  const width = Math.max(...lines.map((row) => row.length));
  return {
    prefecture: prefectureOf(heads[title][0])?.prefCode ?? null,
    columns: Array.from({ length: width - 1 }, (_, i) => i + 1).map((c) => ({
      column: c,
      header: headerOf(rows, title + 1, first, 0, c),
      values: new Map(lines.map((row) => [yearOf(row), numberOf(row[c])])),
    })),
  };
}

/**
 * 県の列が左右に繰り返し、1 県が複数の行を使う表 (公園ごとの行と「計」の行)。見出しが「都道府県名」の列をすべて県の列と読む。
 * 値は、県の列から offset だけ右の列で、県の行から次の県の行の前までにある最初 (first) か最後 (last) の数値。
 */
export function panelValues(rows, { offset, pick }) {
  const head = rows.findIndex((row) => row.filter((v) => /^都道府/.test(flat(v))).length > 1);
  if (head < 0) return null;
  const values = new Map();
  rows[head].forEach((cell, c) => {
    if (!/^都道府/.test(flat(cell))) return;
    const starts = rows.flatMap((row, r) => (r > head && prefectureOf(row[c]) ? [r] : []));
    starts.forEach((r, i) => {
      // 表の末尾の「合計」(全国) の行は県の行ではない
      const span = rows.slice(r, starts[i + 1] ?? rows.length);
      const total = span.findIndex((row) => row.slice(c, c + offset).some((v) => /^(合計|総計|全国)/.test(flat(v))));
      const numbers = span.slice(0, total < 0 ? undefined : total).map((row) => row[c + offset]).filter(isNumber).map(numberOf);
      if (numbers.length > 0) values.set(prefectureOf(rows[r][c]).prefCode, pick === 'first' ? numbers[0] : numbers.at(-1));
    });
  });
  return { header: flat(rows[head][rows[head].findIndex((v) => /^都道府/.test(flat(v))) + offset]), values };
}
