import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adFixture } from './ad-fixture.mjs';
import {
  collectTraffic,
  needsTraffic,
  parseAds,
  periods,
  checkedAds,
} from '../pilot-traffic.mjs';
import { MEASUREMENT_REPORTS } from '../../../metrics/lib/journey-ga4-reports.mjs';
const spec = MEASUREMENT_REPORTS['sns-inbound'];
const t = {
  id: 1213,
  utm_url:
    'https://stats47.jp/survey/kakei-chousa?utm_source=instagram&utm_medium=social&utm_campaign=kakei-dec26&utm_content=profile',
  posted_at: '2026-12-22T10:03:00Z',
  post_url: 'https://www.instagram.com/reel/abc/',
};
const w = periods(t.posted_at)[0];
const path = '/ranking/squid-consumption-quantity';
const data = {
  metadata: { timeZone: 'Asia/Tokyo' },
  rowCount: 1,
  dimensionHeaders: spec.dims.map((name) => ({ name })),
  metricHeaders: spec.metrics.map((name) => ({ name })),
  rows: [
    {
      dimensionValues: ['instagram', 'social', 'kakei-dec26', 'profile'].map(
        (value) => ({ value })
      ),
      metricValues: ['7', '2', '9'].map((value) => ({ value })),
    },
  ],
};
const collect = (report) =>
  collectTraffic(
    new Map([['a', { w, targets: [t], pagePath: path }]]),
    report,
    () => Date.parse('2026-12-30T00:00:00Z')
  );
test('訪問と同じ国内期間・UTM・掲載ページで当サイトの AdSense だけを別取得。円未満も保存', async () => {
  const requests = [];
  const r = await collect(async (req) => {
    requests.push(req);
    return req.currencyCode ? adFixture(data) : data;
  });
  assert.deepEqual(r.errors, []);
  const [base, ad] = requests;
  const filters = ad.dimensionFilter.andGroup.expressions;
  assert.deepEqual(
    filters.slice(0, -1),
    base.dimensionFilter.andGroup.expressions
  );
  assert.equal(filters.at(-2).filter.stringFilter.value, path);
  assert.deepEqual(filters.at(-1).filter, {
    fieldName: 'adSourceName',
    stringFilter: {
      matchType: 'EXACT',
      caseSensitive: true,
      value: 'Google AdSense account (pub-9055416085403520)',
    },
  });
  assert.equal(ad.currencyCode, 'JPY');
  assert.deepEqual(ad.dateRanges, base.dateRanges);
  assert.deepEqual(ad.dimensions, base.dimensions);
  const [item] = r.inbound;
  assert.equal(item.ads.yen, 0.01234);
  assert.equal(item.ads.impressions, 4);
  assert.equal(item.traffic.sessions, 7);
  assert.equal(needsTraffic(item, '2026-12-31', w.due), false);
  assert.throws(() => checkedAds({ ...item.ads, source: 'other' }));
});
test('広告行なし、別UTM、集計失敗では流入を残し再照会。明示0円は取得済み', async () => {
  for (const kind of ['empty', 'wrong', 'failure', 'zero']) {
    const ad = adFixture(data, '0');
    if (kind === 'empty') {
      ad.rows = [];
      ad.rowCount = 0;
    }
    if (kind === 'wrong')
      ad.rows[0].dimensionValues = [
        ...data.rows[0].dimensionValues.slice(0, 3),
        { value: 'other' },
      ];
    if (kind === 'failure') ad.metadata.currencyCode = 'USD';
    const r = await collect(async (req) => (req.currencyCode ? ad : data));
    const [item] = r.inbound;
    assert.equal(item.traffic.views, 9);
    assert.equal(r.errors.length, kind === 'failure' ? 1 : 0);
    assert.equal(item.ads?.yen, kind === 'zero' ? 0 : undefined);
    assert.equal(needsTraffic(item, w.due, w.due), false);
    assert.equal(needsTraffic(item, '2027-01-02', w.due), kind !== 'zero');
    assert.equal(needsTraffic(item, '2027-01-03', w.due), false);
  }
});
test('重複・制限付きの集計・負の金額・空欄は不採用', () => {
  const a = adFixture(data);
  for (const patch of [
    { timeZone: 'UTC' },
    { subjectToThresholding: true },
    { dataLossFromOtherRow: true },
    { samplingMetadatas: [{}] },
    { schemaRestrictionResponse: { activeMetricRestrictions: [{}] } },
  ])
    assert.throws(() =>
      parseAds({ ...a, metadata: { ...a.metadata, ...patch } })
    );
  assert.throws(() =>
    parseAds({ ...a, rowCount: 2, rows: [...a.rows, ...a.rows] })
  );
  for (const n of ['-1', '', 'NaN', '1e400'])
    assert.throws(() => parseAds(adFixture(data, n)));
});
