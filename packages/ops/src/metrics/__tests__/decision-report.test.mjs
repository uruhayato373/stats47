import assert from 'node:assert/strict';
import test from 'node:test';
import {
  adWindow,
  breakdown,
  measuredNumber,
  reviewQueue,
} from '../decision-report.mjs';
import { publishedRevenue } from '../lib/adsense-page-types.mjs';
import { readPageRevenue, savePageRevenue } from '../private-page-revenue.mjs';

const week = '2026-W50';
test('前週単価で分けた収益増減は元の差と一致。欠測を0に変えない', () => {
  const result = breakdown({ pv: 10, yen: 60 }, { pv: 15, yen: 75 });
  assert.deepEqual(result, { difference: 15, volume: 30, price: -15 });
  assert.equal(breakdown({ pv: 0, yen: 0 }, { pv: 1, yen: 3 }), null);
  for (const x of ['', null, ' ', '(not set)', false])
    assert.equal(measuredNumber(x), null);
  assert.equal(measuredNumber('0'), 0);
});
test('広告枠ごとの実績は確定7日の同一ソース・期間と照合する', () => {
  const base = {
    status: 'complete',
    periodKind: 'finalized7d',
    periodStart: '2026-12-06',
    periodEnd: '2026-12-12',
    source: 'adsense-management-api-v2',
    isFinalized: true,
    currencyCode: 'JPY',
    rowCount: 1,
    windowDays: 7,
  };
  const read = (changes) =>
    adWindow(
      [{ week }],
      { week, jobs: { units: { ...base, ...changes } } },
      week,
      'units'
    );
  assert.equal(read({}).length, 1);
  for (const changes of [
    { periodEnd: '2026-12-13' },
    { rowCount: 2 },
    { currencyCode: 'USD' },
    { isFinalized: false },
    { status: 'partial' },
  ])
    assert.throws(() => read(changes));
});
test('期限・判定記録を分け、他週と重複の判定を採用しない', () => {
  const row = { id: 'c', title: '検証', due: '2026-12-20', hasTarget: true };
  const v = { subjectId: 'c', label: 'pending', reason: '不足' };
  const check = (verdicts, w = week) =>
    reviewQueue([row], { week: w, verdicts }, week, '2026-12-20')[0];
  assert.equal(check([]).ready, true);
  assert.equal(check([v]).label, 'pending');
  assert.equal(check([v], '2026-W49').label, null);
  assert.equal(check([v, v]).label, null);
  assert.throws(() => reviewQueue([row, row], null, week));
});
test('索引に一致する公開パスだけをIDに変換。公開URLや任意の検索語を保存しない', async () => {
  const pages = [
    { href: '/a', id: 'p1', published: true },
    { href: '/b', id: 'p2', published: false },
  ];
  const item = {
    pagePath: '/a',
    screenPageViews: '51',
    publisherAdImpressions: '3',
    totalAdRevenue: '0',
  };
  const rows = publishedRevenue(
    pages,
    [
      item,
      ...['/b', '/a?secret', '/c'].map((pagePath) => ({ ...item, pagePath })),
    ],
    week
  );
  assert.deepEqual(rows, [
    { week, page_id: 'p1', page_views: 51, ad_impressions: 3, revenue_yen: 0 },
  ]);
  assert.throws(() => publishedRevenue(pages, [item, item], week));
  assert.throws(() =>
    publishedRevenue(pages, [{ ...item, totalAdRevenue: null }], week)
  );
  const files = new Map();
  const store = {
    put: (key, data) => files.set(key, data),
    get: (key) => files.get(key),
  };
  await savePageRevenue(week, 'source\n', rows, store);
  assert.deepEqual(await readPageRevenue(week, 'source\r\n', store), rows);
  assert.deepEqual(await readPageRevenue(week, 'other', store), []);
  const [k] = files.keys();
  files.set(k, Buffer.from('{"count":0}'));
  await assert.rejects(readPageRevenue(week, 'source\n', store));
  await assert.rejects(savePageRevenue(week, 'source', [], store));
});

test('収益の照合対象に公開済みの県内ランキングと地図を含み、IDは重複しない', async () => {
  const { tsImport } = await import('tsx/esm/api');
  const { revenueCatalog } = await tsImport('../revenue-catalog.ts', import.meta.url);
  const { fileURLToPath } = await import('node:url');
  const pages = revenueCatalog(fileURLToPath(new URL('../../../../../', import.meta.url))).filter(p => p.published);
  const extra = pages.filter(p => p.kind === 'route');
  assert.ok(extra.some(p => p.href.startsWith('/municipalities/ranking/')));
  assert.ok(extra.some(p => p.href.startsWith('/geo/')));
  assert.ok(extra.every(p => !/[?#]/.test(p.href)));
  assert.equal(new Set(pages.map(p => p.id)).size, pages.length);
});
