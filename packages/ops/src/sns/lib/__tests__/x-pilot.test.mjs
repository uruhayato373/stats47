import { adFixture } from './ad-fixture.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  approved,
  publication,
  reaction,
  evaluate,
  parseTraffic,
  assess,
  periods,
} from '../x-pilot.mjs';
import { collect } from '../x-pilot-collect.mjs';
import { MEASUREMENT_REPORTS } from '../../../metrics/lib/journey-ga4-reports.mjs';
import { loadAll } from '../../sns-posts-store.cjs';

const day = 86400000;
const spec = MEASUREMENT_REPORTS['sns-inbound'];
const scheduled = () =>
  approved(loadAll()).map((p) => ({ ...p, status: 'scheduled', posted_at: null, post_url: null }));
const tweet = (p) => ({
  href: '/stats47jp373/status/' + p.id,
  publishedAt: new Date(Date.parse(p.scheduled_at) + 1000).toISOString(),
  text: p.caption,
});
const posted = (p) => ({
  ...p,
  status: 'posted',
  posted_at: tweet(p).publishedAt,
  post_url: 'https://x.com' + tweet(p).href,
});
const detail = (p, now) => ({
  url: p.post_url,
  at: new Date(now).toISOString(),
  publishedAt: p.posted_at,
  text: p.caption,
  views: '1,203\n 件の表示',
  reposts: '0 件のリポスト件。リポスト',
  likes: '2 件のいいね。いいねする',
  replies: '0 件の返信。返信する',
});
function report(targets, values = ['4', '2', '6']) {
  return {
    metadata: { timeZone: 'Asia/Tokyo' },
    rowCount: targets.length,
    dimensionHeaders: spec.dims.map((name) => ({ name })),
    metricHeaders: spec.metrics.map((name) => ({ name })),
    rows: targets.map((p) => ({
      dimensionValues: [...new URL(p.utm_url).searchParams.values()].map((value) => ({ value })),
      metricValues: values.map((value) => ({ value })),
    })),
  };
}

test('14件の承認とUTMの一意性を確認し、別の投稿・未承認・UTMの再使用を除外', () => {
  const posts = scheduled();
  assert.deepEqual(
    posts.map((p) => p.id),
    [1197, 1199, ...Array.from({ length: 12 }, (_, i) => 1201 + i)]
  );
  assert.throws(() => approved(posts.slice(1)));
  assert.throws(() => approved([...posts, { ...posts[0], id: 12345 }]));
  posts[2].approval = { state: 'pending' };
  assert.throws(() => approved(posts));
});
test('予約超過・同じ見出し・別人・時刻不明・複数候補・既存URLでは公開にしない', () => {
  const [p] = scheduled();
  const t = tweet(p),
    now = Date.parse(t.publishedAt);
  assert.equal(publication(p, [t], [], now).posted_at, t.publishedAt);
  assert.equal(publication(p, [t], [], now - 1), null);
  for (const timeline of [
    [],
    [t, { ...t, href: t.href + '1' }],
    [{ ...t, publishedAt: null }],
    [{ ...t, href: '/other/status/123' }],
    [{ ...t, text: t.text.split('\n')[0] + '\n別の投稿' }],
    [{ ...t, publishedAt: new Date(now - day).toISOString() }],
  ])
    assert.equal(publication(p, timeline, [], now), null);
  assert.equal(publication(p, [t], [posted(p)], now), null);
});
test('実公開から168時間以上192時間未満。明示ゼロだけ採用し、省略数値と時刻違いは保留', () => {
  const p = posted(scheduled()[0]),
    start = Date.parse(p.posted_at) + 7 * day;
  const d = detail(p, start);
  const m = reaction(p, d, start);
  assert.deepEqual([m.impressions, m.shares, m.likes, m.saves], [1203, 0, 2, null]);
  assert.equal(evaluate(p, [m], [], start).measure, false);
  assert.equal(evaluate(p, [], [], start + day).status, '反応欠測');
  for (const diff of [
    { views: '1.2万 件の表示' },
    { views: '1.2K Views' },
    { reposts: '' },
    { url: d.url + '1' },
    { publishedAt: p.scheduled_at },
    { at: new Date(start - 1).toISOString() },
    { at: new Date(start + day).toISOString() },
  ])
    assert.throws(() => reaction(p, { ...d, ...diff }, start + day));
});
test('GA4は案別。欠落・明示ゼロ・関与なしを区別し不完全なレポートを拒否', () => {
  const [p, q] = scheduled();
  const data = report([p], ['0', '0', '0']);
  const [zero, empty] = parseTraffic(data, spec, [p, q]);
  const s = { impressions: 10 };
  assert.equal(assess(s, zero.traffic), '案内リンクを点検');
  assert.equal(assess(s, empty.traffic), '保留');
  assert.equal(assess(s, { sessions: 1, engaged: 0 }), '着地先を点検');
  assert.equal(assess(null, { sessions: 1, engaged: 1 }), '保留');
  for (const bad of [
    report([p, p]),
    report([p], ['', '', '']),
    { ...data, rowCount: 2 },
    { ...data, metadata: { ...data.metadata, subjectToThresholding: true } },
  ])
    assert.throws(() => parseTraffic(bad, spec, [p]));
});
test('朝の定例を全日再現。14件の公開・初週の反応・国内7日と28日を各1回記録。再実行で増えない', async () => {
  const posts = scheduled(),
    metrics = [],
    records = [];
  let pages = 0,
    calls = 0;
  for (
    let now = Date.parse('2026-12-20T09:05:00+09:00');
    now <= Date.parse('2027-01-13T09:05:00+09:00');
    now += day
  ) {
    for (let i = 0; i < 2; i++) {
      const result = await collect({
        posts,
        metrics,
        records,
        clock: () => now,
        withPage: (fn) => {
          pages++;
          return fn({});
        },
        timeline: async () => posts.map(tweet),
        detail: async (_, url) =>
          detail(
            posts.find((p) => p.post_url === url),
            now
          ),
        report: async (request) => {
          calls++;
          const expr = request.dimensionFilter.andGroup.expressions;
          assert.equal(expr[0].filter.stringFilter.value, 'Japan');
          const tags = expr.find(
            (e) => e.filter.fieldName === 'sessionCampaignName' && e.filter.inListFilter
          ).filter.inListFilter.values;
          const data = report(posts.filter((p) => tags.includes('buzz-map-' + p.content_key)));
          return request.currencyCode ? adFixture(data) : data;
        },
      });
      assert.deepEqual(result.errors, []);
      if (i) assert.equal(result.patches.length + result.samples.length + result.inbound.length, 0);
      metrics.push(...result.samples);
      records.unshift(...result.inbound);
    }
  }
  assert.equal(pages, 14);
  assert.equal(calls, 18);
  assert.ok(records.every((r) => r.ads?.yen === 0.01234));
  assert.equal(metrics.length, 14);
  assert.equal(records.length, 28);
  for (const p of posts) {
    assert.equal(p.posted_at, tweet(p).publishedAt);
    const row = evaluate(p, metrics, records, Date.parse('2027-01-14'));
    assert.ok(row.social);
    assert.ok(row.windows.every((w) => w.verdict === '関与あり・再現性を確認'));
  }
  assert.equal(periods(posts.at(-1).posted_at)[1].due, '2027-01-09');
});
test('X認証の失敗はGA4を止めない。該当行なしは翌日に再取得し、同日の再試行はしない', async () => {
  const posts = scheduled().map(posted);
  const now = Date.parse('2026-12-28T09:05:00+09:00');
  const result = await collect({
    posts,
    metrics: [],
    records: [],
    clock: () => now,
    withPage: async () => {
      throw Error('login');
    },
    report: async () => report([]),
  });
  assert.equal(result.errors.length, 1);
  assert.equal(result.inbound.length, 2);
  assert.equal(evaluate(posts[0], [], result.inbound, now).windows[0].collect, false);
  assert.equal(evaluate(posts[0], [], result.inbound, now + day).windows[0].collect, true);
  assert.equal(evaluate(posts[0], [], result.inbound, now + 4 * day).windows[0].collect, false);
});
