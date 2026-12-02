#!/usr/bin/env node
/**
 * rakuten-report.mjs — 楽天アフィリエイトの成果を、管理画面が使う JSON API から読んで月別に記録する (読み取り専用)。
 *
 * 楽天アフィリエイトに公開の成果 API は無い。管理画面 (affiliate.rakuten.co.jp/report) は同じオリジンの
 * 次の JSON を読んで表を描くので、ログイン済みのセッションでそれを読む (2026-10-01 に実画面の通信で確認):
 *   /api/report/monthly?date=YYYY-MM&overview=1 … その月の発生 (totals: clicks / sales=売上件数 / amount=売上金額 / rewards=成果報酬・未確定)
 *   /api/report/reward?date=YYYY-01             … その年の成果確定月ごとの確定額 (rows: yearmonth / points / cash / transfer)
 *
 * 記録先: data/affiliate/rakuten-results.json (record-rakuten-results.mjs と同じ形。同じ月は上書き)
 * - 当月と前月の発生を毎回取り直す (前月の成果は月をまたいで動くため)
 * - confirmedYen は「その月に確定した額」(ポイント + キャッシュ + 銀行振込)。発生月の確定額ではない
 *
 * セッション: 週次の取得は collect.mjs が渡す MEASUREMENT_BROWSER_STATE_PATH、手元の単体実行は .local/playwright-rakuten-state.json。
 * ログイン画面へ戻されたら auth_required で止まる (値を作らない)。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAKUTEN_RESULTS_PATH, upsertRecord } from './record-rakuten-results.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const REPORT_URL = 'https://affiliate.rakuten.co.jp/report/summary';

/** JST の当月と前月 (YYYY-MM)。 */
export function targetMonths(now = new Date()) {
  const jst = new Date(now.getTime() + 9 * 3600000);
  const y = jst.getUTCFullYear();
  const m = jst.getUTCMonth();
  const fmt = (yy, mm) => `${yy}-${String(mm + 1).padStart(2, '0')}`;
  return m === 0 ? [fmt(y - 1, 11), fmt(y, 0)] : [fmt(y, m - 1), fmt(y, m)];
}

const isCount = (v) => Number.isInteger(v) && v >= 0;

/** API の応答を検査して月の記録にする。形が違えば report_schema_changed。 */
export function buildRecords({ months, overviews, rewards, observedAt }) {
  const confirmed = new Map();
  for (const year of rewards) {
    if (!Array.isArray(year?.rows)) throw new Error('report_schema_changed: reward');
    for (const r of year.rows) {
      if (!/^\d{4}-\d{2}$/.test(r?.yearmonth) || ![r.points, r.cash, r.transfer].every(isCount)) throw new Error('report_schema_changed: reward_row');
      confirmed.set(r.yearmonth, r.points + r.cash + r.transfer);
    }
  }
  return months.map((month, i) => {
    const t = overviews[i]?.totals;
    if (!t || ![t.clicks, t.sales, t.amount, t.rewards].every(isCount)) throw new Error('report_schema_changed: monthly');
    if (!confirmed.has(month)) throw new Error('report_incomplete: reward_month_missing');
    return { month, clicks: t.clicks, orders: t.sales, amountYen: t.amount, estimatedYen: t.rewards,
      confirmedYen: confirmed.get(month), observedAt, source: 'collector:rakuten-affiliate-api' };
  });
}

/**
 * 日別の応答 (/api/report/monthly?date=YYYY-MM。overview=1 を付けないと日ごとの rows が返る。2026-12-02 に実機で確認) を、
 * 収益の明細 (data/revenue/daily/rakuten-<YYYY-MM>.json) の 1 回分にする。
 * 取得範囲はその月の 1 日〜 min(月末, end)。範囲の日が 1 日でも応答に無ければ止める (欠けた日を 0 にしない)。
 * 発生 (sales 件数・rewards = 成果報酬の未確定額) は occurred、クリックは clicks。0 の値は行にしない。
 * @param {{month:string, body:any, end:string, observedAt:string}} input
 */
export function buildDailyBatch({ month, body, end, observedAt }) {
  if (!Array.isArray(body?.rows)) throw new Error('report_schema_changed: monthly_rows');
  const [y, m] = month.split('-').map(Number);
  const monthEnd = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  const start = `${month}-01`;
  const last = end < monthEnd ? end : monthEnd;
  if (last < start) return null;
  const byDate = new Map();
  for (const r of body.rows) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r?.date) || ![r.clicks ?? 0, r.sales ?? 0, r.amount ?? 0, r.rewards ?? 0].every(isCount)) throw new Error('report_schema_changed: monthly_row');
    byDate.set(r.date, r);
  }
  const rows = [];
  for (let d = start; d <= last; d = new Date(Date.parse(`${d}T00:00:00Z`) + 86400000).toISOString().slice(0, 10)) {
    const r = byDate.get(d);
    if (!r) throw new Error(`report_incomplete: rakuten_day_missing ${d}`);
    if (r.clicks) rows.push({ date: d, channel: 'rakuten', productId: null, kind: 'clicks', quantity: r.clicks, finality: 'provisional', observedAt });
    if (r.sales || r.rewards) rows.push({ date: d, channel: 'rakuten', productId: null, kind: 'occurred', quantity: r.sales ?? 0, amountYen: r.rewards ?? 0, finality: 'provisional', observedAt });
  }
  return { channel: 'rakuten', start, end: last, rows, observedAt };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const statePath = process.env.MEASUREMENT_BROWSER_STATE_PATH || join(ROOT, '.local/playwright-rakuten-state.json');
  if (!existsSync(statePath)) { console.error('session_missing'); process.exit(1); }
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ storageState: statePath, locale: 'ja-JP', timezoneId: 'Asia/Tokyo' });
    const page = await context.newPage();
    await page.goto(REPORT_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3000);
    if (!page.url().startsWith('https://affiliate.rakuten.co.jp/report')) throw new Error('auth_required: redirected_to_login');
    const months = targetMonths();
    const years = [...new Set(months.map((m) => m.slice(0, 4)))];
    const get = (path) => page.evaluate(async (p) => {
      const res = await fetch(p, { headers: { accept: 'application/json' } });
      if (res.status === 401 || res.status === 403) return { __auth: true };
      if (!res.ok) return { __status: res.status };
      return res.json();
    }, path);
    const overviews = [];
    for (const m of months) overviews.push(await get(`/api/report/monthly?date=${m}&overview=1`));
    const rewards = [];
    for (const y of years) rewards.push(await get(`/api/report/reward?date=${y}-01`));
    if ([...overviews, ...rewards].some((r) => r?.__auth)) throw new Error('auth_required: api_401');
    if ([...overviews, ...rewards].some((r) => r?.__status)) throw new Error('collection_failed: api_status');
    const records = buildRecords({ months, overviews, rewards, observedAt: new Date().toISOString() });
    const path = join(ROOT, RAKUTEN_RESULTS_PATH);
    let results = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
    for (const r of records) results = upsertRecord(results, r);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(results, null, 2) + '\n');
    console.log(JSON.stringify({ status: 'pass', months: records.map((r) => ({ month: r.month, orders: r.orders, estimatedYen: r.estimatedYen, confirmedYen: r.confirmedYen })) }));
    // 収益の明細の入力 (--daily-out <path>)。既定は当月と前月、過去分は --daily-months YYYY-MM,YYYY-MM,... (続いた月)
    const flag = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
    const dailyOut = flag('--daily-out');
    if (dailyOut) {
      const dailyMonths = flag('--daily-months')?.split(',') ?? months;
      const yesterday = new Date(Date.now() + 9 * 3600000 - 86400000).toISOString().slice(0, 10);
      const observedAt = new Date().toISOString();
      const batches = [];
      for (const m of dailyMonths) {
        if (!/^\d{4}-\d{2}$/.test(m)) throw new Error('--daily-months は YYYY-MM のカンマ区切り');
        const body = await get(`/api/report/monthly?date=${m}`);
        if (body?.__auth) throw new Error('auth_required: api_401');
        if (body?.__status) throw new Error('collection_failed: api_status');
        const batch = buildDailyBatch({ month: m, body, end: yesterday, observedAt });
        if (batch) batches.push(batch);
      }
      // 続いた月を 1 回分にまとめる (summarize.mjs の quality.daily は 1 回分)
      const merged = batches.length ? { channel: 'rakuten', start: batches[0].start, end: batches.at(-1).end, rows: batches.flatMap((b) => b.rows), observedAt } : null;
      writeFileSync(dailyOut, JSON.stringify(merged));
    }
  } catch (error) {
    console.error(String(error.message).slice(0, 200));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
