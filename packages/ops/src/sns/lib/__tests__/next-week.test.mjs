import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessWeek, choose, draft } from '../next-plan.mjs';
import {
  authorize,
  checked,
  ownerApproved,
  reelSlot,
  dayOf,
} from '../next-week.cjs';
import { foodUrl } from '../shopping-reels.cjs';
import { scheduledReel, verifyBytes } from '../pilot.cjs';
import { buildUtmUrl } from '../../sns-utm.cjs';
import { SLOTS, buildSteps } from '../../../daily-task/daily-task.mjs';
const start = '2027-01-04',
  now = Date.parse('2027-01-03T09:05:00+09:00');
const results = Array.from({ length: 21 }, (_, i) => ({
  id: 1197 + i,
  verified: true,
  exposure: 200,
  shares: 2,
  w: {
    due: '2027-01-03',
    at: new Date(now).toISOString(),
    traffic: { sessions: 4, engaged: 4, views: 5 },
    ads: { impressions: 5, yen: i / 10 },
  },
}));
const topic = (ig, i) => {
  const key = 'test-' + i + '-consumption-quantity',
    content_key = ig ? key : 'next7-' + key;
  const utm_url = ig
    ? foodUrl
    : buildUtmUrl({
        canonicalUrl: '/ranking/' + key,
        platform: 'x',
        campaign: 'buzz-map-' + content_key,
        variant: 'map',
      });
  return {
    parent: ig ? 1213 + (i % 5) : 1201 + (i % 12),
    key,
    ig,
    title: key,
    utm_url,
    content_key,
    caption: ig ? '「食費」' + key : key + '\n' + utm_url,
    input: 'a'.repeat(64),
  };
};
const candidates = [
  ...Array.from({ length: 16 }, (_, i) => topic(false, i)),
  ...Array.from({ length: 9 }, (_, i) => topic(true, 20 + i)),
];
const items = choose(results, candidates, [], start);
const posts = items.map((t, i) => {
  const id = 1400 + i;
  const asset = {
    state: 'archived',
    bytes: 1,
    sha256: 'c'.repeat(64),
    ...(t.ig
      ? {
          role: 'video',
          mime: 'video/mp4',
          drive_path: 'SNS素材/instagram/' + id + '/video-1.mp4',
        }
      : {
          role: 'image',
          mime: 'image/png',
          r2: { key: 'sns-assets/x/' + id + '/image-1/test.png' },
        }),
  };
  return draft(t, id, asset, start, now);
});
test('朝の定例は計測後に制作のみを起動し、期間外は停止する', () => {
  const run = (date) => SLOTS[0].steps(new Date(date + 'T09:05:00+09:00'));
  for (const day of ['2027-01-02', '2027-01-14'])
    assert.ok(!run(day).includes('sns-next-week'));
  const steps = run('2027-01-03');
  assert.ok(steps.indexOf('sns-next-week') > steps.indexOf('ig-pilot'));
  assert.match(
    buildSteps('/tmp')['sns-next-week'].argv.join(' '),
    /prepare-next-week.mjs --daily$/
  );
});
test('21件照合と初週を必須にする。再取得前、取得失敗、公開未確認、欠測を実績にしない', () => {
  assert.equal(assessWeek(results, now).ready, true);
  assert.throws(() => assessWeek(results.slice(1), now));
  for (const patch of [
    { verified: false },
    { w: { ...results[0].w, collect: true } },
    { w: { ...results[0].w, adsFailed: true } },
    { w: { ...results[0].w, ads: null } },
  ]) {
    assert.equal(
      assessWeek([{ ...results[0], ...patch }, ...results.slice(1)], now).ready,
      false
    );
  }
  const after = now + 3 * 86400000;
  const missing = {
    ...results[0],
    exposure: 0,
    w: {
      ...results[0].w,
      at: new Date(after).toISOString(),
      traffic: null,
      ads: null,
    },
  };
  const summary = assessWeek([missing, ...results.slice(1)], after);
  assert.equal(summary.ready, true);
  assert.equal(summary.valid.length, 20);
});
test('7日間の21枠をJSTで割り当て、収益の高い親を優先し重複・過去投稿・既存枠を外す', () => {
  assert.equal(posts.length, 21);
  assert.equal(posts[0].parent_post_id, 1212);
  assert.equal(posts[1].parent_post_id, 1217);
  for (let i = 0; i < 7; i++)
    assert.deepEqual(
      posts
        .slice(3 * i, 3 * i + 3)
        .map((p) => [dayOf(p.scheduled_at), p.platform]),
      ['x', 'instagram', 'x'].map((s) => [
        '2027-01-' + String(i + 4).padStart(2, '0'),
        s,
      ])
    );
  const rest = choose(
    results,
    [...candidates, ...candidates],
    [posts[0]],
    start
  );
  assert.equal(rest.length, 20);
  assert.ok(
    !rest.some(
      (t) => t.key === items[0].key || t.scheduled_at === items[0].scheduled_at
    )
  );
  assert.equal(new Set(rest.map((t) => t.key)).size, 20);
});
test('本人が選択した版だけ。改変・期限・二重操作・重複枠を拒否', () => {
  for (const p of posts) {
    const approve = (patch = {}, at = now) =>
      authorize([{ ...p, ...patch }], p.id, p.next_week.review, at);
    assert.equal(ownerApproved(approve()), true);
    for (const patch of [
      { caption: '変更' },
      { assets: [] },
      { scheduled_at: posts[(p.id - 1399) % 21].scheduled_at },
      { utm_url: 'https://example.com' },
      { approval: { state: 'rejected' } },
      approve(),
    ])
      assert.throws(() => approve(patch));
    assert.throws(() => approve({}, Date.parse(p.scheduled_at)));
    assert.throws(() => authorize([p], p.id, 'e'.repeat(64), now));
    assert.throws(() =>
      authorize([...posts, { ...p, id: 0 }], p.id, p.next_week.review, now)
    );
    assert.equal(p.approval.state, 'pending');
  }
});
test('管理画面の承認を旧承認で代替せず、IGの当日・予約表・動画ハッシュを送信時にも再検査', () => {
  const p = posts[1],
    r = authorize(posts, p.id, p.next_week.review, now);
  assert.throws(() => reelSlot({ ...p, approval: { state: 'approved' } }, ''));
  const slot = reelSlot(
    { ...r, status: 'scheduled' },
    new Date(now).toISOString()
  );
  const due = Date.parse(p.scheduled_at);
  assert.equal(scheduledReel([slot], slot.entry, due), slot);
  for (const at of [due - 1, due + 86400000])
    assert.throws(() => scheduledReel([slot], slot.entry, at));
  assert.throws(() =>
    scheduledReel([slot], { ...slot.entry, time: '12:00' }, due)
  );
  assert.throws(() => verifyBytes(slot.asset, Buffer.from('a')));
  assert.throws(() => checked({ ...p, caption: '差替' }));
});
