/**
 * 文化・観光系の都道府県表 3 種を、47 県の値にする。
 *
 * - 文化庁「国宝・重要文化財等都道府県別指定件数一覧」の Excel 5 本 (parseBunkaCounts)
 * - 環境省「温泉利用状況」の PDF (令和6年度: parseOnsenPage ほか。平成10〜令和5年度: 26 ページ) (parseOnsenPage)
 * - 文化庁「宗教年鑑」令和7年版 PDF の 50〜51 ページ (parseShukyoNenkan)
 *
 * どの表も、47 県の値の合計を表の「合計」「総数」「年度計」の行と突き合わせ、合わなければ投げる。
 * 複数県にまたがる物件を両県に数える注記のある表は、注記どおりの差だけを許す。
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import ExcelJS from 'exceljs';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';

const nameToCode = new Map(PREFECTURES.map((p) => [p.prefName, p.prefCode]));
const shortToCode = new Map(PREFECTURES.map((p) => [p.prefName.replace(/[都府県]$/, ''), p.prefCode]));
const compact = (s) => String(s ?? '').normalize('NFKC').replace(/[\s　]+/g, '');

/** 「北 海 道」「青森県」「青森」→ 5 桁の地域コード。県でなければ undefined。 */
export function prefCodeOf(label) {
  const c = compact(label);
  return nameToCode.get(c) ?? shortToCode.get(c);
}

// ───────────── 文化庁 Excel ─────────────

function cellNumber(cell, where) {
  let v = cell.master.value;
  // 計算式のセルは、保存された結果を使う。結果が保存されていない式は、空のセルの合計 (0) である。
  if (v && typeof v === 'object' && ('formula' in v || 'sharedFormula' in v)) v = v.result ?? 0;
  if (v == null || (typeof v === 'string' && v.trim() === '')) return 0;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/,/g, ''));
  assert.ok(Number.isFinite(n) && n >= 0 && Number.isInteger(n), `${where}: 整数でないセル ${JSON.stringify(v)}`);
  return n;
}
const cellText = (cell) => compact(cell.master.value && typeof cell.master.value === 'object' ? '' : cell.master.value);
const colIndex = (letters) => [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);

async function sheetOf(bytes) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes);
  assert.equal(workbook.worksheets.length, 1, 'シートが 1 枚でない');
  return workbook.worksheets[0];
}

/** 都道府県の行 (名前が 47 県のどれか) を、[行番号, 地域コード] の並びで返す。47 県が 1 回ずつ並ぶことを確かめる。 */
function prefectureRows(ws, nameCol) {
  const found = [];
  for (let r = 1; r <= ws.rowCount; r++) {
    const code = prefCodeOf(cellText(ws.getCell(r, colIndex(nameCol))));
    if (code) found.push([r, code]);
  }
  assert.equal(found.length, 47, `都道府県の行が ${found.length} 行`);
  assert.equal(new Set(found.map(([, c]) => c)).size, 47, '都道府県の行が重複');
  return found;
}

function findRow(ws, nameCol, label, from = 1) {
  for (let r = from; r <= ws.rowCount; r++) if (cellText(ws.getCell(r, colIndex(nameCol))) === label) return r;
  throw new Error(`行が見つかりません: ${label}`);
}

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/**
 * @param {{ 1: Buffer, 2: Buffer, 3: Buffer, 4: Buffer, 5: Buffer }} files 94472101_01.xlsx …_05.xlsx のバイト列
 * @returns {{ metrics: Record<string, Record<string, number>>, checks: Record<string, object>, date: string }}
 *   metrics[指標][5桁地域コード] = 件数
 */
export async function parseBunkaCounts(files) {
  const metrics = {};
  const checks = {};
  let serial;

  // 1. 国宝・重要文化財 (A 県名 B-H 美術工芸品 I 計 J 建造物件数 K 棟数 L 計 / N 県名 O-U 美術工芸品 V 計 W 件数 X 棟数 Y 計)
  {
    const ws = await sheetOf(files[1]);
    assert.match(compact(ws.getCell(1, 1).value), /国宝・重要文化財都道府県別指定件数一覧/);
    assert.equal(compact(ws.getCell(7, colIndex('J')).value), '建造物');
    assert.equal(compact(ws.getCell(8, colIndex('J')).value), '件数');
    assert.equal(compact(ws.getCell(8, colIndex('W')).value), '件数');
    const rows = prefectureRows(ws, 'A');
    const num = (r, col) => cellNumber(ws.getCell(r, colIndex(col)), `1:${col}${r}`);
    const nt = {}; const ic = {};
    for (const [r, code] of rows) {
      assert.equal(prefCodeOf(cellText(ws.getCell(r, colIndex('N')))), code, `1: 行 ${r} の左右の県名が違う`);
      const ntArt = sum('BCDEFGH'.split('').map((c) => num(r, c)));
      nt[code] = ntArt + num(r, 'J');
      assert.equal(nt[code], num(r, 'L'), `1: 国宝 行 ${r} の計が部品の和と違う`);
      const icArt = sum('OPQRSTU'.split('').map((c) => num(r, c)));
      ic[code] = icArt + num(r, 'W');
      assert.equal(ic[code], num(r, 'Y'), `1: 重要文化財 行 ${r} の計が部品の和と違う`);
    }
    const total = findRow(ws, 'A', '合計');
    const hoi = findRow(ws, 'A', '補遺');
    const pubNt = num(total, 'L'); const pubIc = num(total, 'Y'); const hoiIc = num(hoi, 'Y');
    const sumNt = sum(Object.values(nt)); const sumIc = sum(Object.values(ic));
    // 注④⑥: 琵琶湖疏水 (国宝・重要文化財) と旧筑後川橋梁 (重要文化財) は 2 県にまたがり両県に計上するので、県計の和は合計より多い
    assert.equal(sumNt + num(hoi, 'L') - pubNt, 1, `1: 国宝の県計の和 ${sumNt} と合計 ${pubNt} の差が注記 (琵琶湖疏水の二重計上 1) と違う`);
    assert.equal(sumIc + hoiIc - pubIc, 2, `1: 重要文化財の県計の和 ${sumIc}+補遺 ${hoiIc} と合計 ${pubIc} の差が注記 (琵琶湖疏水・旧筑後川橋梁の二重計上 2) と違う`);
    metrics['national-treasure-count'] = nt;
    metrics['important-cultural-property-count'] = ic;
    checks['national-treasure-count'] = { prefectureSum: sumNt, nationalTotal: pubNt, doubleCounted: 1 };
    checks['important-cultural-property-count'] = { prefectureSum: sumIc, unallocated: hoiIc, nationalTotal: pubIc, doubleCounted: 2 };
    // 表の日付 (4 行目の数値セル = Excel のシリアル値。右隣が「現在」)
    for (let c = 1; c <= ws.columnCount; c++) {
      const v = ws.getCell(4, c).master.value;
      if (typeof v === 'number') { serial = v; break; }
    }
  }

  // 2. 重要文化的景観・重要伝統的建造物群保存地区 (A 県名 B 市区町村 C 件数 D 市町村 E 地区)
  {
    const ws = await sheetOf(files[2]);
    assert.equal(compact(ws.getCell(6, 4).value), '重要伝統的建造物群保存地区');
    assert.equal(compact(ws.getCell(8, 5).value), '地区');
    const rows = prefectureRows(ws, 'A');
    const out = {};
    for (const [r, code] of rows) out[code] = cellNumber(ws.getCell(r, 5), `2:E${r}`);
    const total = findRow(ws, 'A', '合計');
    const pub = cellNumber(ws.getCell(total, 5), '2:合計');
    assert.equal(sum(Object.values(out)), pub, '2: 重伝建の地区の県計の和が合計と違う');
    metrics['traditional-building-preservation-district-count'] = out;
    checks['traditional-building-preservation-district-count'] = { prefectureSum: pub, nationalTotal: pub };
  }

  // 3. 民俗文化財 (B 県名 S 重要有形民俗文化財 U 重要無形民俗文化財)。2 府県にまたがる物件は別の行で、県の行には入っていない
  {
    const ws = await sheetOf(files[3]);
    assert.equal(compact(ws.getCell(6, colIndex('U')).value), '重要無形民俗文化財');
    const out = {};
    for (const [r, code] of prefectureRows(ws, 'B')) out[code] = cellNumber(ws.getCell(r, colIndex('U')), `3:U${r}`);
    const multi = cellNumber(ws.getCell(findRow(ws, 'B', '2府県'), colIndex('U')), '3:2府県');
    const pub = cellNumber(ws.getCell(findRow(ws, 'B', '合計'), colIndex('U')), '3:合計');
    const sumPref = sum(Object.values(out));
    assert.equal(sumPref + multi, pub, '3: 重要無形民俗文化財の県計の和 + 2府県 が合計と違う');
    metrics['important-intangible-folk-cultural-property-count'] = out;
    checks['important-intangible-folk-cultural-property-count'] = { prefectureSum: sumPref, multiPrefecture: multi, nationalTotal: pub };
  }

  // 4. 史跡名勝天然記念物 (B 県名。右の表の計 U = 史跡 L-N + 名勝 O-Q + 天然記念物 R-T の 9 列の和。特別を含む)
  {
    const ws = await sheetOf(files[4]);
    assert.equal(compact(ws.getCell(2, 2).value), '４．史跡名勝天然記念物'.normalize('NFKC'));
    assert.equal(compact(ws.getCell(5, colIndex('L')).value), '史跡名勝天然記念物');
    assert.equal(compact(ws.getCell(7, colIndex('R')).value), '天然');
    const rows = prefectureRows(ws, 'B');
    const num = (r, col) => cellNumber(ws.getCell(r, colIndex(col)), `4:${col}${r}`);
    const out = {};
    for (const [r, code] of rows) {
      out[code] = sum('LMNOPQRST'.split('').map((c) => num(r, c)));
      assert.equal(out[code], num(r, 'U'), `4: 行 ${r} の計が部品の和と違う`);
    }
    const multi = findRow(ws, 'B', '二都府県以上');
    const undefinedRow = findRow(ws, 'B', '定めず');
    const subtotal = findRow(ws, 'B', '小計');
    const pub = num(subtotal, 'U');
    const sumPref = sum(Object.values(out));
    assert.equal(sumPref + num(multi, 'U') + num(undefinedRow, 'U'), pub, '4: 県計の和 + 二都府県以上 + 定めず が小計と違う');
    metrics['historic-site-scenic-natural-monument-count'] = out;
    checks['historic-site-scenic-natural-monument-count'] = {
      prefectureSum: sumPref, multiPrefecture: num(multi, 'U'), noPrefecture: num(undefinedRow, 'U'), nationalSubtotal: pub,
      grossCount: num(findRow(ws, 'B', '延べ件数'), 'U'),
    };

    // 種別ごとの延べ件数。史跡かつ名勝の物件は史跡にも名勝にも数え、表の「延べ件数」の行と照らす
    const gross = findRow(ws, 'B', '延べ件数');
    for (const [key, cols, totalCol] of [
      ['historic-site-count', 'LMNPS', 'L'],
      ['place-of-scenic-beauty-count', 'OMPQT', 'O'],
      ['natural-monument-count', 'RNQST', 'R'],
    ]) {
      const kind = (r) => sum(cols.split('').map((c) => num(r, c)));
      const byCode = Object.fromEntries(rows.map(([r, code]) => [code, kind(r)]));
      const prefectureSum = sum(Object.values(byCode));
      assert.equal(prefectureSum + kind(multi) + kind(undefinedRow), num(gross, totalCol), `4: ${key} の県計の和が延べ件数と違う`);
      metrics[key] = byCode;
      checks[key] = { prefectureSum, multiPrefecture: kind(multi), noPrefecture: kind(undefinedRow), grossCount: num(gross, totalCol) };
    }
  }

  // 5. 登録文化財 (A 県名 B 登録有形文化財 建造物)
  {
    const ws = await sheetOf(files[5]);
    assert.equal(compact(ws.getCell(8, 2).value), '建造物');
    const rows = prefectureRows(ws, 'A');
    const out = {};
    for (const [r, code] of rows) out[code] = cellNumber(ws.getCell(r, 2), `5:B${r}`);
    const total = findRow(ws, 'A', '合計');
    const pub = cellNumber(ws.getCell(total, 2), '5:合計');
    const sumPref = sum(Object.values(out));
    // 注③④: わたらせ渓谷鐵道笠松トンネル (栃木・群馬) と唐沢堰堤 (山梨・長野) は 2 県にまたがり両県に計上するので、県計の和は合計 (式は SUM-2) より 2 多い
    assert.equal(sumPref - pub, 2, `5: 登録有形文化財 (建造物) の県計の和 ${sumPref} と合計 ${pub} の差が注記 (二重計上 2) と違う`);
    metrics['registered-tangible-cultural-property-building-count'] = out;
    checks['registered-tangible-cultural-property-building-count'] = { prefectureSum: sumPref, nationalTotal: pub, doubleCounted: 2 };
  }

  // 日付: 表の「現在」の前の日付セル (Excel のシリアル値)。全ファイルで同じ日であること。
  const toDate = (v) => new Date(Math.round((Number(v) - 25569) * 86400000)).toISOString().slice(0, 10);
  assert.ok(Number.isFinite(Number(serial)), '1: 日付のセルが数値でない');
  return { metrics, checks, date: toDate(serial) };
}

// ───────────── 環境省 温泉利用状況 PDF ─────────────

const ERA_BASE = { 令和: 2018, 平成: 1988 };
export const pdfPageCount = (pdf) => Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }))[1]);
export const pdfText = (pdf, page, mode = 'layout') => execFileSync('pdftotext', [`-${mode}`, '-f', String(page), '-l', String(page), pdf, '-'],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

/** 「令和６年度温泉利用状況」「１．平成１０年度…」から西暦の年度。 */
export function onsenFiscalYear(text) {
  const m = /(令和|平成)\s*(元|\d+)\s*年度温泉利用状況/.exec(text.normalize('NFKC').replace(/[ \t]+/g, ''));
  assert.ok(m, '年度の見出しが読めない');
  return ERA_BASE[m[1]] + (m[2] === '元' ? 1 : Number(m[2]));
}

const NUM = /^[+-]?\d[\d,]*$/;
// 該当なしは「-」「－」「−」「―」と書かれる (NFKC で - や − になる)。空のセルと同じに扱う
const DASH = /^[-−‐–—―ー]$/;
const toInt = (t) => (DASH.test(t) ? null : Number(t.replace(/,/g, '')));
/** 湧出量 (L/分) の「計」と、自噴+動力の和の差の許容。公表値は各項目を整数に丸めるので、1 県で 1、全国の和で数 L/分ずれる。 */
export const FLOW_ROUNDING_TOLERANCE = { perRow: 1, nationalSum: 5 };

/**
 * 温泉利用状況 1 ページ (pdftotext -layout) から、県ごとの 4 項目を取り出す。
 * 数字は桁をそろえて右寄せなので、「年度計」の行の各数字の右端の位置を列の基準にして、県の行の数字を最も近い列に置く
 * (空のセルがある行でも列がずれない)。列の構成は年度計の行の数字の数で決める (20 列: 湧出量の計あり / 19 列: 自噴・動力のみ)。
 * @returns {{ fiscalYear: number, layout: number, rows: Map<string, {springAreas:number, sources:number, flow:number, guests:number}>, total: object }}
 */
export function parseOnsenPage(text) {
  const fiscalYear = onsenFiscalYear(text);
  const lines = text.split('\n').map((l) => l.normalize('NFKC'));
  const tokens = (line) => [...line.matchAll(/\S+/g)].map((m) => ({ t: m[0], end: m.index + m[0].length }));
  const totalIdx = lines.findIndex((l) => /^\s*\S*年度計/.test(l));
  assert.ok(totalIdx >= 0, `${fiscalYear}: 年度計の行がない`);
  const totalNums = tokens(lines[totalIdx]).filter((x) => NUM.test(x.t) || DASH.test(x.t));
  const n = totalNums.length;
  assert.ok(n === 19 || n === 20, `${fiscalYear}: 年度計の行の数字が ${n} 個 (19 か 20 を想定)`);
  const F = n === 20
    ? { springAreas: 2, sources: 3, flowTotal: 12, flowSelf: 13, flowPump: 14, guests: 17 }
    : { springAreas: 2, sources: 3, flowSelf: 12, flowPump: 13, guests: 16 };
  const ends = totalNums.map((x) => x.end);
  const rows = new Map();
  for (let i = 0; i < totalIdx; i++) {
    const toks = tokens(lines[i]);
    if (!toks.length || NUM.test(toks[0].t)) continue;
    // 先頭の数字より前が県名 (「北 海 道」のように字の間に空白が入る版にも対応)
    const first = toks.findIndex((x) => NUM.test(x.t) || DASH.test(x.t));
    if (first < 0) continue;
    const code = prefCodeOf(toks.slice(0, first).map((x) => x.t).join(''));
    if (!code) continue;
    assert.ok(!rows.has(code), `${fiscalYear}: ${code} が重複`);
    const cells = new Array(n).fill(null);
    const cellTokens = toks.slice(first);
    for (const x of cellTokens) assert.ok(NUM.test(x.t) || DASH.test(x.t), `${fiscalYear} ${code}: 数字でないセル ${x.t}`);
    assert.ok(cellTokens.length <= n, `${fiscalYear} ${code}: 数字が ${cellTokens.length} 個 (列は ${n})`);
    // 全部の列に値があれば順に置く。空のセルがあれば、左から順に、残りの数字が入る余地を残して右端が最も近い列に置く
    let prev = -1;
    cellTokens.forEach((x, i) => {
      let best;
      if (cellTokens.length === n) best = i;
      else {
        const hi = n - (cellTokens.length - i);
        for (let c = prev + 1; c <= hi; c++) if (best === undefined || Math.abs(ends[c] - x.end) < Math.abs(ends[best] - x.end)) best = c;
      }
      cells[best] = toInt(x.t);
      prev = best;
    });
    const v = (k) => cells[F[k]];
    assert.ok(v('springAreas') !== null && v('sources') !== null, `${fiscalYear} ${code}: 温泉地数・源泉総数が空`);
    // 空のセルは 0 でなく「該当なし」だが、足し合わせでは 0 として扱い、年度計との一致で確かめる
    const parts = (v('flowSelf') ?? 0) + (v('flowPump') ?? 0);
    // 計の列がある版は計を使う。自噴+動力との差は丸めの 1 以内
    let flow = parts;
    if (F.flowTotal !== undefined && v('flowTotal') !== null) {
      flow = v('flowTotal');
      assert.ok(Math.abs(flow - parts) <= FLOW_ROUNDING_TOLERANCE.perRow, `${fiscalYear} ${code}: 湧出量の計 ${flow} が自噴+動力 ${parts} と違う`);
    }
    rows.set(code, { springAreas: v('springAreas'), sources: v('sources'), flow, guests: v('guests') ?? 0, guestsBlank: v('guests') === null });
  }
  const totalOf = (nums) => {
    const tv = (k) => toInt(nums[F[k]].t);
    return { springAreas: tv('springAreas'), sources: tv('sources'), flow: F.flowTotal !== undefined ? tv('flowTotal') : tv('flowSelf') + tv('flowPump'), guests: tv('guests') };
  };
  // 年度計の次の行は前年度の年度計 (次の年のページから見た値)。列の数が違えば読まない
  const prevLine = lines.slice(totalIdx + 1).find((l) => l.trim()) ?? '';
  const prevNums = tokens(prevLine).filter((x) => NUM.test(x.t) || DASH.test(x.t));
  const prevTotal = /年度計/.test(prevLine) && prevNums.length === n ? totalOf(prevNums) : null;
  return { fiscalYear, layout: n, rows, total: totalOf(totalNums), prevTotal };
}

/** 1 ページの 47 県の和が年度計と全項目で一致することを確かめる。 */
export function assertOnsenPage(page) {
  assert.equal(page.rows.size, 47, `${page.fiscalYear}: 県の行が ${page.rows.size}`);
  for (const k of ['springAreas', 'sources', 'flow', 'guests']) {
    const s = sum([...page.rows.values()].map((r) => r[k]));
    const tolerance = k === 'flow' ? FLOW_ROUNDING_TOLERANCE.nationalSum : 0;
    assert.ok(Math.abs(s - page.total[k]) <= tolerance, `${page.fiscalYear}: ${k} の県計の和 ${s} が年度計 ${page.total[k]} と違う`);
  }
  assert.ok(![...page.rows.values()].some((r) => r.guestsBlank), `${page.fiscalYear}: 延宿泊利用人員が空の県がある`);
}

// ───────────── 文化庁 宗教年鑑 PDF ─────────────

/**
 * 宗教年鑑の都道府県別の表 (50 ページ) と「現在」の日付 (51 ページ) から、宗教法人の神社・寺院・教会の数。
 * 50 ページの文字層は同じ内容が 2 回並ぶ。最初の 1 回だけを読み、2 回目と同じであることも確かめる。
 */
export function parseShukyoNenkan({ tablePage, datePage }) {
  const t = tablePage.normalize('NFKC');
  assert.match(t.replace(/\s+/g, ''), /神社寺院教会布教所その他計神社寺院教会/, '見出しの列の並びが想定と違う');
  assert.match(datePage.normalize('NFKC').replace(/\s+/g, ''), /令和6年12月31日現在/, '「令和6年12月31日現在」がない');
  const rowRe = /^(\d{1,2})\s+(\S(?:\s?\S)*?)\s+((?:[\d,]+\s+){8}[\d,]+)\s*$/;
  const totalRe = /^((?:[\d,]+\s+){8}[\d,]+)\s*$/;
  const seen = new Map();
  let total;
  for (const line of t.split('\n')) {
    const m = rowRe.exec(line.trim());
    if (m) {
      const code = prefCodeOf(m[2]);
      assert.ok(code, `未知の県名 ${m[2]}`);
      const cells = m[3].trim().split(/\s+/).map(toInt);
      assert.equal(Number(m[1]), PREFECTURES.findIndex((p) => p.prefCode === code) + 1, `${m[2]}: 番号が県の並びと違う`);
      if (seen.has(code)) assert.deepEqual(seen.get(code), cells, `${m[2]}: 2 回目の行が 1 回目と違う`);
      else seen.set(code, cells);
      continue;
    }
    const tm = totalRe.exec(line.trim());
    if (tm) {
      const cells = tm[1].trim().split(/\s+/).map(toInt);
      if (total) assert.deepEqual(cells, total, '総数の行が 2 回で違う');
      else total = cells;
    }
  }
  assert.equal(seen.size, 47, `都道府県の行が ${seen.size} 行`);
  assert.ok(total, '総数の行がない');
  // 宗教団体 (宗教法人を含む) の 6 列と宗教法人の 3 列を、47 県の和と総数で照合する
  for (let i = 0; i < 9; i++) {
    const s = sum([...seen.values()].map((c) => c[i]));
    assert.equal(s, total[i], `列 ${i} の県計の和 ${s} が総数 ${total[i]} と違う`);
  }
  const pick = (i) => Object.fromEntries([...seen].map(([code, c]) => [code, c[i]]));
  return { shrine: pick(6), temple: pick(7), church: pick(8), national: { shrine: total[6], temple: total[7], church: total[8] } };
}

/**
 * 年ごとのページ (値の検算が通ったもの) の年度計を、翌年のページにある「前年度の年度計」と突き合わせ、項目ごとに通る年度を返す。
 * 翌年のページが無い最新年度は、その年のページ内の検算だけで通す。1 項目でも食い違う年度はその項目だけ外す。
 * @param {Array<ReturnType<typeof parseOnsenPage>>} pages
 * @returns {Map<number, Set<string>>} 年度 → 通った項目
 */
export function onsenConsistentItems(pages) {
  const byYear = new Map(pages.map((p) => [p.fiscalYear, p]));
  const out = new Map();
  for (const page of pages) {
    const next = byYear.get(page.fiscalYear + 1);
    const items = new Set();
    for (const k of ['springAreas', 'sources', 'flow', 'guests']) {
      if (!next) { items.add(k); continue; }
      const tolerance = k === 'flow' ? FLOW_ROUNDING_TOLERANCE.nationalSum : 0;
      if (next.prevTotal && Math.abs(next.prevTotal[k] - page.total[k]) <= tolerance) items.add(k);
    }
    out.set(page.fiscalYear, items);
  }
  return out;
}
