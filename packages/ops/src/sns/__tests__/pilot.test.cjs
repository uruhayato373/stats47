const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { pilotSlots, scheduledReel } = require('../lib/pilot.cjs');
const { checkPilotVideo } = require('../instagram-post-from-schedule.cjs');
const { decideLedgerAction, matchIgMediaToLedger } = require('../ig-ledger-core.cjs');
const { trials } = require('../../../../../data/sns/experiments.json');
const { posts } = require('../../../../../data/sns/posts.json');
const source = posts.filter((p) => [1197, 1198, 1199, 1200].includes(p.id));
const slots = pilotSlots(trials, source);
const reels = slots.filter((s) => s.entry);

test('第一候補4件の媒体とUTM・日時・承認・本文・素材を固定する', () => {
  assert.equal(slots.length, 4);
  assert.equal(reels.length, 2);
  for (const patch of [
    { caption: '差し替え' },
    { deleted_at: '2026-12-15' },
    { assets: [] },
    { approval: { state: 'pending' } },
    { content_key: 'other' },
    { status: 'draft', scheduled_at: null },
  ]) {
    assert.throws(() =>
      pilotSlots(
        trials,
        source.map((p) => (p.id === 1198 ? { ...p, ...patch } : p))
      )
    );
  }
  const fifth = structuredClone(trials);
  fifth[0].variants[0].pilot = {};
  assert.throws(() => pilotSlots(fifth, source));
});

for (const reel of reels)
  test('当日だけを許可し、過去動画・未予約・重複を拒否 #' + reel.post.id, () => {
    const { entry, post, proposedAt } = reel;
    const now = Date.parse(proposedAt);
    const clean = { ...post, status: 'scheduled', posted_at: null, post_url: null, external_id: null };
    const read = (patch = {}, slot = entry, time = now) =>
      scheduledReel([{ ...reel, post: { ...clean, ...patch } }], slot, time);
    assert.equal(read().post.id, entry.post_id);
    assert.throws(() => read({}, entry, now - 1));
    assert.throws(() => read({}, entry, Date.parse(entry.date + 'T15:00:00Z')));
    for (const patch of [
      { status: 'draft' },
      { status: 'posted' },
      { external_id: '333' },
      { post_url: 'https://example.org' },
    ])
      assert.throws(() => read(patch));
    for (const patch of [
      { post_id: 733 },
      { type: 'image' },
      { content_key: 'old' },
      { time: '19:02' },
      { date: '2027-01-15' },
    ])
      assert.throws(() => read({}, { ...entry, ...patch }));
  });

test('公開動画の拡張子やHTTP成功だけでは合格させない', async (t) => {
  const bytes = Buffer.from('video');
  const asset = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  const slot = { ...reels[0], asset };
  const url = 'https://example.invalid/' + slot.videoPath;
  const mock = t.mock.method(
    global,
    'fetch',
    async () => new Response(bytes, { headers: { 'content-type': 'video/mp4' } })
  );
  await checkPilotVideo(slot, url);
  for (const [data, type] of [
    ['other', 'video/mp4'],
    ['video', 'text/html'],
  ]) {
    mock.mock.mockImplementation(async () => new Response(data, { headers: { 'content-type': type } }));
    await assert.rejects(() => checkPilotVideo(slot, url));
  }
});

test('同題材の過去投稿に混ぜず、公開直後のURL欠測を外部IDで復旧する', () => {
  const p = { ...reels[0].post, status: 'scheduled', posted_at: null, post_url: null, external_id: null };
  const old = { ...p, id: 733, status: 'posted', post_type: 'original', external_id: '111' };
  const input = {
    postId: p.id,
    mediaId: '222',
    postType: 'reel',
    domain: p.domain,
    contentKey: p.content_key,
    postedAt: reels[0].proposedAt,
    existing: [old, p],
  };
  const decision = decideLedgerAction(input);
  assert.equal(decision.action, 'update');
  assert.equal(decision.id, p.id);
  const posted = { ...p, ...decision.patch };
  assert.equal(decideLedgerAction({ ...input, existing: [old, posted] }).action, 'skip');
  for (const patch of [
    { postId: 999999 },
    { postId: 733 },
    { mediaId: '111' },
    { postType: 'original' },
    { mediaId: '' },
  ])
    assert.throws(() => decideLedgerAction({ ...input, ...patch }));
  const { checkIgPostedIds } = require('../ig-ledger-core.cjs');
  const log = { ...reels[0].entry, post_type: 'reel', media_id: '222', posted_at: input.postedAt };
  checkIgPostedIds([log], [old, posted]);
  assert.throws(() => checkIgPostedIds([log], [old, p]));
  assert.throws(() => checkIgPostedIds([{ ...log, post_id: null }], [old, posted]));
  const r = matchIgMediaToLedger(
    [old, posted],
    [{ id: '222', permalink: 'https://www.instagram.com/reel/actual/' }]
  );
  assert.equal(r.mediaToId.get('222'), p.id);
  assert.equal(r.patches[0].patch.post_url, 'https://www.instagram.com/reel/actual/');
});

test('Xは実URL・実測時刻を検証し、未取得と明示の0を区別する', () => {
  const { xDay7Metric } = require('../lib/pilot.cjs');
  const url = 'https://x.com/stats47jp373/status/123';
  const post = {
    ...slots.find((s) => s.post.id === 1197).post,
    status: 'posted',
    posted_at: '2027-01-14T08:11:00+09:00',
    post_url: url,
  };
  const input = { id: '1197', url, at: '2027-01-21T08:11:00+09:00', impressions: '42', shares: '0' };
  const read = (patch = {}, p = post) =>
    xDay7Metric([{ post: p }], { ...input, ...patch }, Date.parse('2027-01-23T00:00:00Z'));
  assert.equal(read().shares, 0);
  assert.throws(() => read({}, { ...post, status: 'scheduled' }));
  for (const patch of [
    { url: url + '4' },
    { at: '2027-01-21T08:10:59+09:00' },
    { at: '2027-01-22T08:11:00+09:00' },
    { shares: '' },
    { impressions: '-3' },
  ])
    assert.throws(() => read(patch));
  assert.throws(() => xDay7Metric([{ post }], input, Date.parse(post.posted_at)));
});
