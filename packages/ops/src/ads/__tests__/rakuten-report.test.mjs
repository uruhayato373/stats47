import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildDailyBatch, buildRecords, targetMonths } from '../rakuten-report.mjs';

test('当月と前月を JST で決め、1 月は前年 12 月を含める', () => {
  assert.deepEqual(targetMonths(new Date('2026-09-30T15:30:00Z')), ['2026-09', '2026-10']); // JST 10/1 00:30
  assert.deepEqual(targetMonths(new Date('2027-01-05T00:00:00Z')), ['2026-12', '2027-01']);
});

const overview = (clicks, sales, amount, rewards) => ({ total: 0, rows: [], totals: { clicks, sales, amount, rewards } });
const reward = (rows) => ({ total: 0, rows, totals: {} });

test('発生は月の totals、確定はその月に確定した額 (ポイント + キャッシュ + 振込)', () => {
  const recs = buildRecords({
    months: ['2026-09', '2026-10'],
    overviews: [overview(30, 2, 5000, 150), overview(0, 0, 0, 0)],
    rewards: [reward([{ yearmonth: '2026-09', points: 100, cash: 20, transfer: 0 }, { yearmonth: '2026-10', points: 0, cash: 0, transfer: 0 }])],
    observedAt: 'T',
  });
  assert.deepEqual(recs[0], { month: '2026-09', clicks: 30, orders: 2, amountYen: 5000, estimatedYen: 150, confirmedYen: 120, observedAt: 'T', source: 'collector:rakuten-affiliate-api' });
});

// 意図: 応答の形が変わったときに 0 円の記録を作らない (止めて report_* を返す)
test('形が違う応答・確定月の欠落は記録を作らずに止める', () => {
  const ok = reward([{ yearmonth: '2026-10', points: 0, cash: 0, transfer: 0 }]);
  assert.throws(() => buildRecords({ months: ['2026-10'], overviews: [{ totals: { clicks: 1 } }], rewards: [ok], observedAt: 'T' }), /report_schema_changed: monthly/);
  assert.throws(() => buildRecords({ months: ['2026-10'], overviews: [overview(0, 0, 0, 0)], rewards: [{ error: 'x' }], observedAt: 'T' }), /report_schema_changed: reward/);
  assert.throws(() => buildRecords({ months: ['2026-11'], overviews: [overview(0, 0, 0, 0)], rewards: [ok], observedAt: 'T' }), /reward_month_missing/);
});

// 日別の応答から明細を作る。範囲の日が欠けたら止め (欠けた日を 0 にしない)、0 の値は行にしない。
const day = (date, extra = {}) => ({ date, amount: 0, clicks: 0, sales: 0, rewards: 0, ...extra });
test('日別の応答を、月初から昨日までの明細にし、発生とクリックだけを行にする', () => {
  const body = { total: 2, rows: [day('2026-12-01', { clicks: 2 }), day('2026-12-02', { sales: 1, amount: 3000, rewards: 30 }), day('2026-12-03')] };
  const batch = buildDailyBatch({ month: '2026-12', body, end: '2026-12-02', observedAt: 'T' });
  assert.equal(batch.start, '2026-12-01');
  assert.equal(batch.end, '2026-12-02', '昨日より後の日は範囲に入れない');
  assert.deepEqual(batch.rows.map((r) => [r.date, r.kind, r.quantity, r.amountYen ?? null]), [['2026-12-01', 'clicks', 2, null], ['2026-12-02', 'occurred', 1, 30]]);
});

test('範囲の日が応答に無ければ止め、まだ 1 日も終わっていない月は null', () => {
  assert.throws(() => buildDailyBatch({ month: '2026-12', body: { rows: [day('2026-12-01')] }, end: '2026-12-02', observedAt: 'T' }), /rakuten_day_missing 2026-12-02/);
  assert.throws(() => buildDailyBatch({ month: '2026-12', body: { totals: {} }, end: '2026-12-02', observedAt: 'T' }), /report_schema_changed/);
  assert.equal(buildDailyBatch({ month: '2027-01', body: { rows: [] }, end: '2026-12-31', observedAt: 'T' }), null);
});
