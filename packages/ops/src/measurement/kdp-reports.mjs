import ExcelJS from 'exceljs';

const SCHEMAS = {
  '確定済み注文': ['日付', 'タイトル', '著者名', 'ASIN', 'マーケットプレイス', '有料ダウンロード数', '無料ダウンロード数'],
  '既読 KENPC': ['日付', 'タイトル', '著者名', 'ASIN', 'マーケットプレイス', '既読 KENP (Kindle Edition Normalized Pages)'],
  '電子書籍のロイヤリティ': ['ロイヤリティ発生日', 'タイトル', '著者名', 'ASIN', 'マーケットプレイス', 'ロイヤリティの種類', 'コンテンツ区分', '注文数', '払い戻し数', '実質注文数', '平均希望小売価格 (税別)', '平均販売価格 (税別)', '平均ファイルサイズ（MB）', '平均配信コスト', 'ロイヤリティ', '通貨'],
};

export function kdpAsinMap(listings) {
  const asins = new Map();
  for (const [id, listing] of Object.entries(listings)) {
    for (const edition of [listing, ...(listing.previousEditions ?? [])]) {
      if (!edition.asin) continue;
      if (!/^B0[A-Z0-9]{8}$/.test(edition.asin) || edition.author !== 'stats47') throw new Error('account_mismatch');
      if (asins.has(edition.asin) && asins.get(edition.asin) !== id) throw new Error('account_mismatch');
      asins.set(edition.asin, id);
    }
  }
  if (!asins.size) throw new Error('catalog_missing');
  return asins;
}

/**
 * 期間末までに発売済みの書籍 ID。月次レポートが「数えた書籍の範囲」(coverage) を作るときに使い、
 * 期間より後に出品台帳へ足された新刊を過去の月の範囲へ入れない。
 * 版ごとの発売日 (publishedAt。無ければ salesStartedAt) の最も早いものを使う。差し替え版の現行 publishedAt は
 * 新しい日付になるので、現行版だけでは過去の月から外れてしまう。日付がどの版にも無い書籍は外さない (従来どおり)。
 */
export function kdpBookIdsPublishedBy(listings, periodEnd) {
  const ids = [];
  for (const [id, listing] of Object.entries(listings)) {
    const editions = [listing, ...(listing.previousEditions ?? [])].filter(edition => edition.asin);
    if (!editions.length) continue;
    const dates = editions.map(edition => edition.publishedAt ?? edition.salesStartedAt).filter(date => typeof date === 'string');
    if (!dates.length || dates.sort()[0] <= periodEnd) ids.push(id);
  }
  return ids.sort();
}

/** All-account downloads stay private. Only exact authored ASINs become stats47 observations. */
export function parseKdpReport(workbook, listings, period) {
  // period は 1 日 ('YYYY-MM-DD') か、日付の範囲 ({ start, end }。両端を含む)。行の日付が範囲の外なら止める。
  const { start, end } = typeof period === 'string' ? { start: period, end: period } : period;
  const validDay = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(d).toISOString().slice(0, 10) === d;
  if (!validDay(start) || !validDay(end) || start > end) throw new Error('report_incomplete');
  const asins = kdpAsinMap(listings);
  const records = [];
  let excludedRows = 0;
  const seen = new Set();
  const number = (value, integer = true, signed = false) => {
    if (typeof value !== 'number' || !Number.isFinite(value) || (!signed && value < 0) || (integer && !Number.isSafeInteger(value))) throw new Error('report_schema_changed');
    return value;
  };
  for (const [name, columns] of Object.entries(SCHEMAS)) {
    const sheet = workbook.getWorksheet(name);
    if (!sheet || JSON.stringify(sheet.getRow(1).values.slice(1)) !== JSON.stringify(columns)) throw new Error('report_schema_changed');
    for (let i = 2; i <= sheet.rowCount; i++) {
      const cells = sheet.getRow(i).values.slice(1);
      if (cells.length !== columns.length || cells.some(x => x == null || typeof x === 'object')) throw new Error('report_schema_changed');
      const row = Object.fromEntries(columns.map((key, n) => [key, cells[n]]));
      const date = cells[0];
      if (!validDay(date) || date < start || date > end || !/^B0[A-Z0-9]{8}$/.test(row.ASIN) || !row['マーケットプレイス']) throw new Error('report_incomplete');
      const id = asins.get(row.ASIN);
      if (!id) {
        if (String(row['著者名']).trim().toLowerCase() === 'stats47') throw new Error('report_incomplete: unmapped_stats47_asin');
        excludedRows++;
        continue;
      }
      if (row['著者名'] !== 'stats47') throw new Error('account_mismatch');
      const key = JSON.stringify([name, date, row.ASIN, row['マーケットプレイス'], row['ロイヤリティの種類'], row['コンテンツ区分'], row['通貨']]);
      if (seen.has(key)) throw new Error('report_incomplete: duplicate_row');
      seen.add(key);
      // KDP documents orders by marketplace-local day, but KENP by UTC.
      // https://kdp.amazon.com/en_US/help/topic/GX7EGDFGS9CZCA2F
      const common = { id, asin: row.ASIN, date, marketplace: row['マーケットプレイス'],
        dateBasis: name === '既読 KENPC' ? 'UTC' : 'marketplace-local-date' };
      if (name === '確定済み注文') records.push({ ...common, kind: 'processed-orders', paid: number(row['有料ダウンロード数']), free: number(row['無料ダウンロード数']) });
      else if (name === '既読 KENPC') records.push({ ...common, kind: 'kenp', pages: number(row['既読 KENP (Kindle Edition Normalized Pages)']) });
      else {
        if (!/^[A-Z]{3}$/.test(row['通貨'])) throw new Error('report_schema_changed');
        records.push({ ...common, kind: 'estimated-ebook-royalty', amount: number(row['ロイヤリティ'], false, true), currency: row['通貨'] });
      }
    }
  }
  return { schemaVersion: 1, status: 'collected', scope: 'stats47-exact-asin', period: { start, end, basis: 'metric-specific-date' },
    finality: 'provisional', records, coverage: { complete: true, mappedAsins: asins.size, includedRows: records.length, excludedRows },
    limitations: ['注文は処理遅延、KENPは翌月確定まで変更されうる', '電子書籍ロイヤリティは見積り。KU確定ロイヤリティ・入金・税引後収益ではない', '当日・週次確定値・口座全体の売上へ読み替えない'] };
}

/**
 * 取得したレポートを、収益の明細 (data/revenue/daily) の行にする。日付 × 書籍 × ストア × 種類ごとに 1 行へまとめる
 * (ロイヤリティはロイヤリティの種類・コンテンツ区分ごとに行が分かれているので足す)。円以外のロイヤリティがあれば
 * 円に直さず null を返す (明細に書かない)。
 * @returns {Array<object>|null}
 */
export function kdpDailyRows(report, observedAt) {
  const KIND = { 'processed-orders': null, kenp: 'kenp-pages', 'estimated-ebook-royalty': 'royalty-estimate' };
  const rows = new Map();
  const add = (r, kind, field, value) => {
    const key = JSON.stringify([r.date, r.id, r.marketplace, kind]);
    const row = rows.get(key) ?? { date: r.date, channel: 'kdp', productId: r.id, kind, [field]: 0, finality: 'provisional', marketplace: r.marketplace, observedAt };
    row[field] += value;
    rows.set(key, row);
  };
  for (const r of report.records) {
    if (!(r.kind in KIND)) throw new Error('report_schema_changed');
    if (r.kind === 'processed-orders') { add(r, 'paid-orders', 'quantity', r.paid); add(r, 'free-orders', 'quantity', r.free); }
    else if (r.kind === 'kenp') add(r, 'kenp-pages', 'quantity', r.pages);
    else { if (r.currency !== 'JPY') return null; add(r, 'royalty-estimate', 'amountYen', r.amount); }
  }
  return [...rows.values()];
}

export async function openKdpReports(page) {
  // The URL was observed on the account-verified bookshelf's Reports link.
  await page.goto('https://kdpreports.amazon.co.jp/dashboard', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const initialAuthRedirect = /signin|\/ap\//.test(page.url());
  const yesterday = page.getByRole('tab', { name: '昨日', exact: true }).first();
  try {
    // domcontentloaded may belong to an intermediate SSO document. Observe the
    // report UI without submitting credentials or interacting with a challenge.
    await yesterday.waitFor({ state: 'visible', timeout: 30000 });
  } catch (error) {
    const url = new URL(page.url());
    if (/signin|\/ap\//.test(url.pathname)) {
      const passwordVisible = await page.locator('input[type="password"]').first().isVisible().catch(() => false);
      // No query strings, tokens, page text or account identifiers in diagnostics.
      throw new Error(`auth_required: ${JSON.stringify({ initialAuthRedirect, origin: url.origin, path: url.pathname, passwordVisible })}`);
    }
    throw error;
  }
  if (new URL(page.url()).origin !== 'https://kdpreports.amazon.co.jp') throw new Error('account_mismatch: reports_origin');
  console.log(JSON.stringify({ event: 'kdp_reports_ready', initialAuthRedirect }));
  return yesterday;
}

/** 週次の取得で取り直す日数。週 1 回の取得が遅れても穴が開かないよう、1 週より長く重ねて取る */
export const KDP_RANGE_DAYS = 35;
const ROYALTIES_URL = 'https://kdpreports.amazon.co.jp/royalties';
const toJaDate = iso => { const [y, m, d] = iso.split('-'); return `${y}年${m}月${d}日`; };
const fromJaDate = text => { const m = /^(\d{4})年(\d{2})月(\d{2})日$/.exec(String(text ?? '').trim()); return m ? `${m[1]}-${m[2]}-${m[3]}` : null; };
const shiftDays = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

/**
 * 「ロイヤリティの見積り」の画面で期間を指定し、日付 × 書籍の xlsx を取る (2026-12-02 に実機で確認)。
 * ダッシュボードは今日・昨日・今月しか選べないが、この画面は開始日と終了日を選べ、同じ 3 枚のシート
 * (確定済み注文・既読 KENPC・電子書籍のロイヤリティ) を落とす。
 * 選べる最も古い日は約 90 日前で、それより前の開始日は画面が黙って繰り上げる。繰り上げた日を明細の取得範囲に
 * しないと、取っていない日を 0 として書いてしまうので、画面に入った日付を読み戻して期間にする。
 * 既定は昨日 (JST) までの KDP_RANGE_DAYS 日。過去分の取得は start / end を渡す。
 */
export async function collectKdpReport(page, listings, outputPath, { now = new Date(), start = null, end = null } = {}) {
  const yesterday = new Date(now.getTime() + 9 * 3600000 - 86400000).toISOString().slice(0, 10);
  const to = end ?? yesterday;
  const from = start ?? shiftDays(to, -(KDP_RANGE_DAYS - 1));
  await openKdpReports(page);
  await page.goto(ROYALTIES_URL, { waitUntil: 'domcontentloaded', timeout: 45000 });
  const startInput = page.locator('#ikigai-meridian-date-range-start');
  await startInput.waitFor({ state: 'visible', timeout: 30000 });
  const endInput = page.locator('input[type="text"]').nth(1);
  for (const [input, value] of [[startInput, toJaDate(from)], [endInput, toJaDate(to)]]) {
    await input.click();
    await input.press('Meta+A');
    await input.fill(value);
    await input.press('Enter');
    await page.waitForTimeout(1500);
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(3000);
  const applied = { start: fromJaDate(await startInput.inputValue()), end: fromJaDate(await endInput.inputValue()) };
  if (!applied.start || applied.end !== to || applied.start < from || applied.start > to) throw new Error('report_incomplete: range_not_applied');
  const downloadButton = page.getByRole('button', { name: 'レポートのダウンロード', exact: true });
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 90000 }), downloadButton.click(),
  ]);
  if (!/\.xlsx$/i.test(download.suggestedFilename())) throw new Error('report_schema_changed');
  await download.saveAs(outputPath);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(outputPath);
  return parseKdpReport(workbook, listings, applied);
}
