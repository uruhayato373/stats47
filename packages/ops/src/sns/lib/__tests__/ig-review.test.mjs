import { adFixture } from './ad-fixture.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadAll } from '../../sns-posts-store.cjs';
import { decideLedgerAction } from '../../ig-ledger-core.cjs';
import { pilotSlots } from '../pilot.cjs';
import { confirmReel, weeklyProof } from '../ig-pilot.cjs';
import {
  inspectReel,
  retryAction,
  reviewReels,
  verdict,
} from '../ig-review.mjs';
import { MEASUREMENT_REPORTS } from '../../../metrics/lib/journey-ga4-reports.mjs';

const trials = JSON.parse(
  readFileSync(
    new URL('../../../../../../data/sns/experiments.json', import.meta.url)
  )
).trials;
const slots = pilotSlots(trials, loadAll())
  .filter((s) => s.entry)
  .map((s) => ({
    ...s,
    post: {
      ...s.post,
      status: 'scheduled',
      post_url: null,
      posted_at: null,
      external_id: null,
    },
  }));
const [a, b] = slots;
const day = 86400000;
const start = (s) => Date.parse(s.proposedAt) + 600000;
const iso = (t) => new Date(t).toISOString();
const reel = (s) => ({
  id: '78' + s.post.id,
  caption: s.post.caption,
  timestamp: iso(start(s)),
  permalink: 'https://www.instagram.com/reel/test' + s.post.id + '/',
  media_product_type: 'REELS',
});
const point = (s, at) => ({
  platform: 'instagram',
  sns_post_id: String(s.post.id),
  content_key: reel(s).id,
  fetched_at: iso(at),
  views: '83',
  reach: '41',
  likes: '2',
  comments: '0',
  shares: '1',
  saves: '0',
  avg_watch_ms: '4200',
  skip_rate: '0.4',
});
function observation(s, at) {
  const p = point(s, at);
  const result = weeklyProof(
    [s],
    [s.post],
    [reel(s)],
    { username: 'stats47jp', fetched_at: p.fetched_at },
    [p]
  );
  assert.deepEqual(result.errors, []);
  assert.equal(result.patches.length, 1);
  return { ...result.proofs[0], point: p };
}
function ga(s) {
  const spec = MEASUREMENT_REPORTS['sns-inbound'];
  return {
    metadata: { timeZone: 'Asia/Tokyo' },
    rowCount: 1,
    dimensionHeaders: spec.dims.map((name) => ({ name })),
    metricHeaders: spec.metrics.map((name) => ({ name })),
    rows: [
      {
        dimensionValues: [...new URL(s.url).searchParams.values()].map(
          (value) => ({ value })
        ),
        metricValues: ['5', '3', '9'].map((value) => ({ value })),
      },
    ],
  };
}
test('本人の一覧・投稿時刻・本文・URL・IDが揃って初めて公開確定。送信時刻や予約時刻は使わない', () => {
  const m = reel(a),
    now = start(a) + 60000;
  assert.equal(confirmReel(a, [m], [], now).posted_at, m.timestamp);
  assert.equal(confirmReel(a, [m, m], [], now), null);
  for (const patch of [
    { caption: '別の投稿' },
    { id: '' },
    { permalink: '' },
    { media_product_type: 'FEED' },
    { permalink: 'https://example.com/reel/test/' },
    { timestamp: iso(start(a) - day) },
    { timestamp: iso(now + 1) },
  ])
    assert.equal(confirmReel(a, [{ ...m, ...patch }], [], now), null);
  assert.equal(
    confirmReel(
      a,
      [m],
      [{ platform: 'instagram', id: 111, external_id: m.id }],
      now
    ),
    null
  );
  assert.equal(
    confirmReel({ ...a, post: { ...a.post, external_id: '11' } }, [m], [], now),
    null
  );
  assert.throws(() =>
    weeklyProof([a], [], [m], { username: 'other', fetched_at: iso(now) }, [])
  );
  const pointA = point(a, now);
  const bad = weeklyProof(
    [a],
    [],
    [m],
    { username: 'stats47jp', fetched_at: iso(now) },
    [pointA, pointA]
  );
  assert.equal(bad.patches.length, 0);
  assert.equal(bad.errors.length, 1);
});
test('媒体IDだけの行を公開と誤認せず、実測168時間以上192時間未満だけを採用。欠測と0を区別', () => {
  const t = start(a) + 7 * day;
  const accepted = { ...a.post, external_id: reel(a).id };
  const result = decideLedgerAction({
    postId: accepted.id,
    postType: 'reel',
    mediaId: accepted.external_id,
    domain: accepted.domain,
    contentKey: accepted.content_key,
    postedAt: a.proposedAt,
    existing: [accepted],
  });
  assert.equal(result.reason, 'awaiting-publication');
  const pending = {
    ...a,
    post: {
      ...a.post,
      status: 'posted',
      external_id: reel(a).id,
      posted_at: a.proposedAt,
    },
  };
  assert.equal(inspectReel(pending, [], [], t).status, '公開未確認');
  const o = observation(a, t);
  const r = inspectReel(
    a,
    [observation(a, t - 1), o, observation(a, t + day)],
    [],
    t + day
  );
  assert.equal(r.social.fetched, iso(t));
  assert.equal(r.social.saves, 0);
  assert.equal(r.social.avgWatchMs, 4200);
  assert.equal(
    inspectReel(
      a,
      [observation(a, t - 1), observation(a, t + day)],
      [],
      t + day
    ).status,
    '反応欠測'
  );
  assert.equal(
    inspectReel(a, [{ ...o, point: { ...o.point, saves: '' } }], [], t).social,
    null
  );
  assert.throws(() =>
    inspectReel(
      a,
      [{ ...o, point: { ...o.point, sns_post_id: '1200' } }],
      [],
      t
    )
  );
  assert.equal(verdict(r.social, null), '保留');
  assert.equal(
    verdict(r.social, { sessions: 0, engaged: 0 }),
    'プロフィールの案内を点検'
  );
  assert.equal(verdict(r.social, { sessions: 2, engaged: 0 }), '着地先を点検');
});
test('翌朝の欠測時のみ計測を1度再実行。投稿APIは再実行しない', () => {
  const t = start(a) + 7 * day + 10 * 3600000;
  const rows = [inspectReel(a, [observation(a, t - 7 * day)], [], t)];
  assert.equal(retryAction(rows, [], t), 'measure');
  assert.equal(retryAction(rows, [{ status: 'in_progress' }], t), 'wait');
  assert.equal(
    retryAction(
      rows,
      [
        {
          status: 'completed',
          event: 'workflow_dispatch',
          createdAt: iso(t - 60000),
        },
      ],
      t
    ),
    'none'
  );
  assert.equal(
    retryAction([inspectReel(a, [observation(a, t)], [], t)], [], t),
    'none'
  );
  assert.equal(
    retryAction([inspectReel(a, [], [], t + day)], [], t + day),
    'none'
  );
});
test('2本の公開、各翌朝の実測、国内初週と28日の共用リンク、再実行の冪等性', async () => {
  let records = [],
    calls = 0;
  const observations = [];
  for (const date of [
    '2026-12-21',
    '2026-12-22',
    '2026-12-28',
    '2026-12-29',
    '2027-01-02',
    '2027-01-09',
  ]) {
    const now = Date.parse(date + 'T09:05:00+09:00');
    if (date.startsWith('2026-12'))
      for (const s of slots)
        if (start(s) < now)
          observations.push(observation(s, now - 3 * 3600000));
    const run = () =>
      reviewReels({
        slots,
        observations,
        records,
        clock: () => now,
        report: async (request) => {
          calls++;
          assert.equal(
            request.dimensionFilter.andGroup.expressions[0].filter.stringFilter
              .value,
            'Japan'
          );
          const campaign =
            request.dimensionFilter.andGroup.expressions.find(
              (e) => e.filter.fieldName === 'sessionCampaignName' && e.filter.inListFilter
            ).filter.inListFilter.values[0];
          const data = ga(slots.find((s) => s.post.content_key === campaign));
          return request.currencyCode ? adFixture(data) : data;
        },
      });
    const result = await run();
    assert.deepEqual(result.errors, []);
    records = result.records;
    assert.deepEqual((await run()).records, records);
  }
  assert.equal(calls, 8);
  assert.ok(records.every((r) => r.ads?.yen === 0.01234));
  assert.equal(records.length, 4);
  for (const s of [a, b]) {
    const r = inspectReel(s, observations, records, Date.parse('2027-02-07'));
    assert.deepEqual(
      r.windows.map((w) => w.due),
      s === a ? ['2026-12-28', '2027-01-02'] : ['2026-12-29', '2027-01-09']
    );
    assert.ok(
      r.windows.every((w) => w.verdict === '関与あり・同じ導線で再検証')
    );
    assert.equal(r.social.views, 83);
  }
});
test('別題材の共用リンクを除外し翌日再取得。取得失敗は訪問ゼロにしない', async () => {
  const now = start(a) + 8 * day;
  const input = {
    slots: [a],
    observations: [observation(a, now - 1)],
    records: [],
    clock: () => now,
  };
  const r = await reviewReels({ ...input, report: async () => ga(b) });
  assert.equal(r.records[0].traffic, null);
  assert.equal(r.rows[0].windows[0].state, '該当行なし');
  assert.equal(
    inspectReel(a, input.observations, r.records, now + day).windows[0].collect,
    true
  );
  const bad = await reviewReels({
    ...input,
    report: async () => {
      throw Error('offline');
    },
  });
  assert.equal(bad.errors.length, 1);
  assert.deepEqual(bad.records, []);
});

import {
  shoppingSlots,
  approvedShopping,
  reelSlots,
} from '../shopping-reels.cjs';
import { reelBookings, reelGate, scheduledReel } from '../pilot.cjs';
function foodFixture() {
  const ledger = JSON.parse(
    readFileSync(
      new URL('../../../../../../data/sns/experiments.json', import.meta.url)
    )
  );
  ledger.shopping.profileCheckedAt = null;
  const posts = loadAll().map((p) =>
    p.id >= 1213 && p.id <= 1217
      ? {
          ...p,
          status: 'draft',
          approval: { state: 'pending' },
          post_url: null,
          posted_at: null,
          external_id: null,
        }
      : p
  );
  return { ledger, posts };
}
test('追加５件は未承認なら予約・公開照合・計測対象外。承認後も共通リンク未確認、同日重複、審査後の変更は停止', () => {
  const { ledger, posts } = foodFixture();
  const drafts = shoppingSlots(ledger, posts);
  assert.equal(drafts.length, 5);
  assert.throws(() => approvedShopping(ledger, posts));
  assert.deepEqual(
    reelSlots(ledger, posts).map((s) => s.post.id),
    [1198, 1200]
  );
  const [first] = drafts;
  const now = Date.parse('2026-12-20T03:00:00Z');
  const gate = () =>
    reelGate({
      slots: approvedShopping(ledger, posts),
      account: {
        fetched_at: iso(now),
        permissions: { publish: 'ok', insights: 'ok' },
      },
      now,
      inboundEnd: '2026-12-12',
    });
  const book = (existing = []) =>
    reelBookings({
      slots: approvedShopping(ledger, posts),
      gate: gate(),
      existing,
      now,
    });
  assert.throws(() => scheduledReel(drafts, first.entry, start(first)));
  first.post.approval.state = 'approved';
  assert.throws(() => book(), /実機確認/);
  ledger.shopping.profileCheckedAt = iso(now);
  assert.deepEqual(book(), [first.entry]);
  assert.throws(
    () => book([{ date: first.entry.date, post_id: 123 }]),
    /予約表/
  );
  first.post.status = 'scheduled';
  assert.equal(reelSlots(ledger, posts).length, 3);
  first.post.caption += '差替';
  assert.throws(() => reelSlots(ledger, posts), /再審査/);
});
test('７日連続の公開・翌朝と７日後・国内２期間を再現。食費は題材別のページ条件を落とさない', async () => {
  const { ledger, posts } = foodFixture();
  ledger.shopping.profileCheckedAt = '2026-12-20T03:00:00Z';
  for (const s of shoppingSlots(ledger, posts)) {
    s.post.approval.state = 'approved';
    s.post.status = 'scheduled';
  }
  const all = [a, b, ...reelSlots(ledger, posts).slice(2)];
  let records = [],
    calls = 0;
  const observations = [];
  for (let i = 1; i <= 24; i++) {
    const now = Date.parse('2026-12-20T09:05:00+09:00') + i * day;
    const rows = all.map((s) => inspectReel(s, observations, records, now));
    if (retryAction(rows, [], now) === 'measure')
      for (const s of all.filter((s) => start(s) < now))
        observations.push(observation(s, now - 5000));
    const run = () =>
      reviewReels({
        slots: all,
        observations,
        records,
        clock: () => now,
        report: async (request) => {
          calls++;
          const f = request.dimensionFilter.andGroup.expressions.map(
            (e) => e.filter
          );
          const page = f.find((e) => e.fieldName === 'pagePath');
          const campaign = f.find(
            (e) => e.fieldName === 'sessionCampaignName' && e.inListFilter
          ).inListFilter.values[0];
          const target =
            campaign === 'kakei-dec26'
              ? all.find(
                  (s) => s.pagePath && s.pagePath === page?.stringFilter.value
                )
              : all.find((s) => s.post.content_key === campaign);
          assert.ok(target);
          return request.currencyCode ? adFixture(ga(target)) : ga(target);
        },
      });
    const result = await run();
    assert.deepEqual(result.errors, []);
    records = result.records;
    assert.deepEqual((await run()).records, records);
  }
  assert.equal(calls, 28);
  assert.ok(records.every((r) => r.ads?.yen === 0.01234));
  assert.equal(records.filter((r) => r.pagePath).length, 10);
  for (const s of all) {
    const row = inspectReel(s, observations, records, Date.parse('2027-01-14'));
    assert.ok(row.social);
    assert.ok(row.windows.every((w) => w.traffic?.sessions === 5));
  }
});

import { eveningCheck } from '../ig-pilot.cjs';
test('当日夜に定期実行が来ない場合のみ起動可。開始済み、失敗、受付済み、前日分、下書きは再送しない', () => {
  const s = slots[0],
    day = s.entry.date;
  const early = {
    createdAt: day + 'T12:03:00+09:00',
    startedAt: day + 'T12:05:00+09:00',
    status: 'completed',
    conclusion: 'success',
  };
  const check = (opts = {}) =>
    eveningCheck({
      day,
      now: Date.parse(day + 'T20:15:00+09:00'),
      slots: [s],
      entries: [s.entry],
      posted: false,
      runs: [early],
      ...opts,
    });
  assert.equal(check(), '未起動');
  assert.match(
    check({
      runs: [{ ...early, startedAt: s.proposedAt, conclusion: 'failure' }],
    }),
    /起動済み/
  );
  assert.match(check({ runs: [{ ...early, status: 'queued' }] }), /実行中/);
  assert.match(check({ runs: [] }), /履歴不明/);
  assert.match(check({ posted: true }), /配信記録あり/);
  assert.equal(check({ now: start(s) + 86400000 }), '確認時間外');
  assert.equal(check({ slots: [], entries: [] }), '予約なし');
  assert.throws(() => check({ entries: [s.entry, s.entry] }), /不一致/);
  assert.throws(
    () => check({ slots: [{ ...s, post: { ...s.post, status: 'draft' } }] }),
    /未予約/
  );
});
