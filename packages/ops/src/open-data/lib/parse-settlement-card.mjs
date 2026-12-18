/**
 * 総務省「市町村決算カード」(都道府県ごとの xlsx。1 団体 1 シート) から、財政指標と決算の主な額を取り出す。
 * 値の位置はセル番地で固定し、同じ行の見出しの文言を毎シート確かめる。見出しがずれていたら落とす (値を黙って読み違えない)。
 * 番地は令和4〜6年度のカードで確かめた (2026-12-18。3 年度 × 1,741 団体で見出しのずれ 0 件)。
 *
 * 1 枚のカードには当年度と前年度の 2 列がある。前年度の列は後から訂正された値のことがある (前年度のカードと違う団体がある) ので、
 * 当年度の値と前年度の列を分けて返す。どちらを採るかは呼び出し側が決める。
 */
import ExcelJS from 'exceljs';

/** [キー, 見出しの番地, 見出しの先頭の文言, 当年度の番地, 前年度の番地 | null, 単位] */
export const CARD_FIELDS = [
  ['revenueTotal', 'BZ11', '歳入総額', 'CO11', 'CY11', '千円'],
  ['expenditureTotal', 'BZ12', '歳出総額', 'CO12', 'CY12', '千円'],
  ['realBalance', 'BZ15', '実質収支', 'CO15', 'CY15', '千円'],
  ['standardFiscalScale', 'CF54', '標準財政規模', 'CS54', 'DA54', '千円'],
  ['fiscalStrengthIndex', 'CF55', '財政力指数', 'CS55', 'DA55', '指数'],
  ['realBalanceRatio', 'CF56', '実質収支比率', 'CS56', 'DA56', '％'],
  ['realDeficitRatio', 'CH58', '実質赤字比率', 'CS58', 'DA58', '％'],
  ['consolidatedDeficitRatio', 'CH59', '連結実質赤字比率', 'CS59', 'DA59', '％'],
  ['realDebtServiceRatio', 'CH60', '実質公債費比率', 'CS60', 'DA60', '％'],
  ['futureBurdenRatio', 'CH61', '将来負担比率', 'CS61', 'DA61', '％'],
  ['localBondBalance', 'CF65', '地方債現在高', 'CS65', 'DA65', '千円'],
  ['currentBalanceRatio', 'AH70', '経常収支比率', 'AK71', null, '％'],
  ['currentBalanceRatioExclSpecialBonds', 'AL72', '(減収補塡債(特例分)', 'AR71', null, '％'],
];

/** 全角・半角の空白と改行を除く (見出しは「経 常 収 支 比 率」のように字の間に空白がある)。 */
export const squash = (v) => String(v ?? '').replace(/[\s\u3000]/g, '');

/** ExcelJS のセル値 → 素の値 (数式は結果、リッチテキストは文字列)。 */
export function plain(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'object') {
    if ('result' in value) return plain(value.result);
    if (Array.isArray(value.richText)) return value.richText.map((t) => t.text).join('');
    if (value instanceof Date) return value;
  }
  return value;
}

/** カードの数値: 「-」は該当なし (null)。数でも「-」でもない文字列は落とす。 */
export function cardNumber(value, where) {
  const v = plain(value);
  if (v === null || v === '' || v === '-' || v === '－' || v === '―') return null;
  if (typeof v === 'number') return v;
  const n = Number(String(v).replace(/,/g, ''));
  if (!Number.isFinite(n)) throw Error(`${where}: not a number: ${JSON.stringify(v)}`);
  return n;
}

/** 1 シート → { prefName, name, municipalityType, fiscalYearLabel, current: {...}, previous: {...} }。 */
export function parseCardSheet(ws) {
  const cell = (addr) => plain(ws.getCell(addr).value);
  const where = (addr) => `${ws.name}!${addr}`;
  const out = {
    sheet: ws.name,
    prefName: squash(cell('BZ7')),
    name: squash(cell('CK7')),
    municipalityType: squash(cell('DB2')),
    fiscalYearLabel: squash(cell('D2')),
    current: {},
    previous: {},
  };
  if (!out.prefName || !out.name) throw Error(`${ws.name}: 都道府県名・団体名が空`);
  for (const [key, labelAddr, label, curAddr, prevAddr] of CARD_FIELDS) {
    const got = squash(cell(labelAddr));
    if (!got.startsWith(squash(label))) throw Error(`${where(labelAddr)}: 見出しが「${label}」でない (${got})`);
    out.current[key] = cardNumber(ws.getCell(curAddr).value, where(curAddr));
    if (prevAddr) out.previous[key] = cardNumber(ws.getCell(prevAddr).value, where(prevAddr));
  }
  return out;
}

/** 1 ファイル (xlsx の Buffer) → シートごとの結果。目次のシートは飛ばす。 */
export async function parseCardWorkbook(buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  return wb.worksheets.filter((ws) => !ws.name.includes('目次')).map(parseCardSheet);
}

/** 健全化判断比率の基礎数値 (xlsm・Sheet1) → 団体ごとの { code, prefName, name, 比率, 標準財政規模 }。4 行目から値。 */
export async function parseKenzenkaBaseFigures(buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const ws = wb.getWorksheet('Sheet1');
  if (!ws) throw Error('Sheet1 が無い');
  const head = (c) => squash(plain(ws.getCell(3, c).value));
  const expected = { 2: '地方公共団体コード', 3: '都道府県名', 4: '市区町村名', 6: '実質赤字比率', 7: '連結実質赤字比率', 8: '実質公債費比率', 9: '将来負担比率', 10: '標準財政規模' };
  for (const [c, label] of Object.entries(expected)) if (head(Number(c)) !== label) throw Error(`基礎数値 3 行目 ${c} 列が「${label}」でない (${head(Number(c))})`);
  const rows = [];
  ws.eachRow((row, r) => {
    if (r < 4) return;
    // 団体コードは文字列のことも数値のこともある (数値だと先頭の 0 が落ちる。令和5年度の基礎数値で 1,384 行が数値)。
    const raw = plain(row.getCell(2).value);
    const code = typeof raw === 'number' ? String(raw).padStart(6, '0') : String(raw ?? '').trim();
    if (!/^\d{6}$/.test(code)) return;
    const at = (c) => cardNumber(row.getCell(c).value, `Sheet1!R${r}C${c}`);
    rows.push({ code, areaCode: code.slice(0, 5), prefName: squash(plain(row.getCell(3).value)), name: squash(plain(row.getCell(4).value)),
      realDeficitRatio: at(6), consolidatedDeficitRatio: at(7), realDebtServiceRatio: at(8), futureBurdenRatio: at(9), standardFiscalScale: at(10) });
  });
  return rows;
}

/** 表記ゆれ (ケ/ヶ・梼/檮) を寄せた突き合わせ用の名前。 */
export const nameKey = (prefName, name) => `${squash(prefName)}|${squash(name)}`.replace(/ヶ/g, 'ケ').replace(/檮/g, '梼');
