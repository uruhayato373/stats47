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
const NATIONAL_KEY = '計';

/** 県名のセル。前の番号 (「01 北海道」「(1)北海道」) と後ろの注の記号は無視する。「京都市」「東京都区部」は県ではない */
export function prefectureOf(value) {
  if (typeof value !== 'string' || value.length > 20) return null;
  return NAMES.get(flat(value).replace(/^[\d.()_]+/, '').replace(/[\d*※)]+$/, '')) ?? null;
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

/** 県ごとの塊の見出し。「北海道 Hokkaido」と、題の終わりの「(1時間当たり)-北海道-」を読む */
function headingOf(value) {
  if (typeof value !== 'string') return null;
  const text = flat(value);
  return NAMES.get(text.replace(/[A-Za-z]+$/, '')) ?? NAMES.get(/[-―─]([^-―─]+)[-―─]$/.exec(text)?.[1]) ?? null;
}

/**
 * 県名だけの行の下に、どの県も同じ並びの行 (産業別など) が続く表。県名の行から数えた行の位置を block にし、行の名前を見出しの先頭に付ける。
 * 行の名前が県どうしでそろわない位置は返さない。
 */
function stackedTables(rows) {
  const columns = new Map();
  rows.forEach((row, r) => row.forEach((value, c) => {
    const pref = row.some(isNumber) ? null : headingOf(value);
    if (!pref) return;
    if (!columns.has(c)) columns.set(c, new Map());
    if (!columns.get(c).has(pref.prefCode)) columns.get(c).set(pref.prefCode, r);
  }));
  const found = [...columns].sort((a, b) => b[1].size - a[1].size || a[0] - b[0])[0];
  if (!found || found[1].size < MIN_PREFECTURES) return [];
  const headings = [...found[1]];
  const starts = headings.map(([, r]) => r).sort((a, b) => a - b);
  const gap = Math.min(...starts.slice(1).map((r, i) => r - starts[i]));
  const first = starts[0];
  const labelOf = (row) => { const end = (row ?? []).findIndex(isNumber); return (row ?? []).slice(0, end < 0 ? 2 : end).map(flat).filter((t) => t !== '').slice(0, 2).join(' '); };
  const headerBottom = rows.findIndex((row, r) => r > first && row.some(isNumber));
  const top = Math.max(0, first - HEADER_ROWS, rows.slice(0, first).findLastIndex((row) => row.some(isNumber)) + 1);
  const tables = [];
  for (let offset = 1; offset < gap; offset += 1) {
    const prefRows = headings.map(([code, r]) => [code, r + offset]);
    const label = labelOf(rows[first + offset]);
    if (label === '' || !prefRows.every(([, r]) => { const other = labelOf(rows[r]); return other === label || other.startsWith(`${label} `); })) continue;
    const width = Math.max(...prefRows.map(([, r]) => rows[r].length));
    const list = [];
    for (let c = 1; c < width; c += 1) {
      const values = new Map(prefRows.map(([code, r]) => [code, numberOf(rows[r][c])]));
      if ([...values.values()].filter((v) => typeof v === 'number').length < MIN_PREFECTURES) continue;
      list.push({ column: c, header: `${label}/${headerOf(rows, top, headerBottom, 0, c)}`, national: null, values });
    }
    if (list.length > 0) tables.push({ block: offset, transposed: false, prefectures: prefRows.length, caption: [label], columns: list });
  }
  return tables;
}

const transpose = (rows) => Array.from({ length: Math.max(0, ...rows.map((r) => r.length)) }, (_, c) => rows.map((r) => r[c] ?? null));

/** シートの中の県の表を全部返す。県が横に並ぶ表は縦横を入れ替えて読む */
export function prefectureTables(rows) {
  const down = tableOf(rows, false);
  if (down.length > 0) return down;
  const across = rows.length > 600 ? [] : tableOf(transpose(rows), true);
  return across.length > 0 ? across : stackedTables(rows);
}

/**
 * 品目の名前の列と県の列が並び、品目ごとに一部の県だけの行と「計」の行が続く表 (特産果樹など)。
 * 品目の名前は最初の行だけにあるので、次の名前が出るまでを同じ品目と読む。改ページで同じ名前が繰り返しても 1 つにまとめる。
 */
export function groupedTables(rows) {
  const counts = new Map();
  for (const row of rows) row.forEach((value, c) => { if (c > 0 && prefectureOf(value)) counts.set(c, (counts.get(c) ?? 0) + 1); });
  const [prefColumn] = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] ?? [];
  if (prefColumn === undefined) return [];
  const first = rows.findIndex((row) => prefectureOf(row[prefColumn]));
  const groups = new Map();
  let name = '';
  for (const row of rows.slice(first)) {
    const label = flat(row[prefColumn - 1]);
    const code = prefectureOf(row[prefColumn])?.prefCode ?? (flat(row[prefColumn]) === '計' ? NATIONAL_KEY : null);
    if (label !== '') name = label;
    if (!code) continue;
    if (!groups.has(name)) groups.set(name, new Map());
    if (groups.get(name).has(code)) throw new Error(`${name}: ${flat(row[prefColumn])} appears twice`);
    groups.get(name).set(code, row);
  }
  const width = Math.max(...rows.map((row) => row.length));
  const headers = Array.from({ length: width }, (_, c) => headerOf(rows, Math.max(0, first - HEADER_ROWS), first, prefColumn, c));
  return [...groups].map(([group, byCode]) => ({ group, columns: Array.from({ length: width - prefColumn - 1 }, (_, i) => prefColumn + 1 + i).map((column) => ({
    column, header: headers[column], national: byCode.has(NATIONAL_KEY) ? numberOf(byCode.get(NATIONAL_KEY)[column]) : null,
    values: new Map([...byCode].filter(([code]) => code !== NATIONAL_KEY).map(([code, row]) => [code, numberOf(row[column])])),
  })) }));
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

/**
 * 1 県 1 枚の表で、地域コードの列と行の名前の列が合う 1 行を読む。行の名前は labelColumns のセルを "/" でつないだもの。
 * 見出しは、地域コードが最初に出る行より上にある、その列の文字をつないだもの。
 */
export function labelledRow(sheets, { areaColumn, areaCode, labelColumns, label, column }) {
  const nameOf = (row) => labelColumns.map((c) => flat(row[c])).join('/');
  const hits = sheets.flatMap(({ rows }) => {
    const first = rows.findIndex((row) => /^\d{5}$/.test(flat(row[areaColumn])));
    return rows.filter((row) => flat(row[areaColumn]) === areaCode && nameOf(row) === label).map((row) => ({
      value: numberOf(row[column]) ?? row[column] ?? null,
      header: rows.slice(0, first).map((row) => row[column]).filter((v) => typeof v === 'string').map(flat).filter(Boolean).join('/'),
    }));
  });
  return hits.length === 1 ? hits[0] : null;
}

/**
 * 県が何枚ものシートに分かれる表 (rows: 'one') と、1 県が医療圏などの複数の行に分かれる表 (rows: 'sum') の 1 列を読む。
 * 県の列のセルが県名 (または全国の計) の行だけを使い、期・月の行は読まない。
 */
export function gatheredColumn(sheets, { sheets: names, prefectureColumn, rows: mode }, column) {
  const values = new Map();
  let national = null;
  let header = null;
  for (const name of names) {
    const rows = sheets.find((s) => s.name === name)?.rows;
    if (!rows) return null;
    const keyOf = (row) => prefectureOf(row[prefectureColumn])?.prefCode ?? (/^(全国|合)?計$/.test(flat(row[prefectureColumn])) ? NATIONAL_KEY : null);
    const first = rows.findIndex((row) => keyOf(row) !== null);
    header ??= rows.slice(0, first).map((row) => flat(row[column])).filter(Boolean).join('/');
    for (const row of rows) {
      const key = keyOf(row);
      const value = numberOf(row[column]);
      if (key === null) continue;
      if (key === NATIONAL_KEY) national ??= value;
      else if (!values.has(key)) values.set(key, value);
      else if (mode === 'sum' && isNumber(values.get(key)) && isNumber(value)) values.set(key, values.get(key) + value);
      else return null;
    }
  }
  return { column, header, national, values };
}

/**
 * 分類 (業種など) が行、県が列で、1 県が複数の項目の列を持つ表から、1 つの分類の 1 つの項目を県ごとに読む。
 * 県の名前は県の最初の列にだけ書かれていることがあるので、項目の列から左へ最も近い名前を、その列の県とする。
 */
export function crossColumn(rows, { row: label, item }) {
  const countOf = (row) => new Set(row.map((v) => prefectureOf(v)?.prefCode).filter(Boolean)).size;
  const head = rows.findIndex((row) => countOf(row) > 40);
  if (head < 0) return null;
  const lines = rows.slice(head + 1).filter((row) => row.some((v) => flat(v) === label));
  if (lines.length !== 1) return null;
  const values = new Map();
  let national = null;
  rows[head + 1].forEach((cell, c) => {
    if (flat(cell) !== item) return;
    const at = rows[head].slice(0, c + 1).findLastIndex((v) => flat(v) !== '');
    // 「神 奈」「川」のように、県の名前が隣の列へ分かれていることがある
    const [before, name, after] = [at - 1, at, at + 1].map((i) => flat(rows[head][i]));
    const code = (prefectureOf(name) ?? prefectureOf(name + after) ?? prefectureOf(before + name))?.prefCode;
    if (code && values.has(code)) throw new Error(`${label}: ${name} has two columns of ${item}`);
    if (code) values.set(code, numberOf(lines[0][c]));
    else if (NATIONAL.test(name)) national = numberOf(lines[0][c]);
  });
  return { header: item, national, values };
}
