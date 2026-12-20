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

// 意図: 認証・権限・計測・リンクの実機確認が 1 つでも欠けたら予約できず、古い記録や過ぎた日時を合格にしない。
const { reelGate, reelBookings } = require('../lib/pilot.cjs');
test('予約の関門は、認証・権限・国内集計・リンクの実機確認がすべて揃ったときだけ開く', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  const account = { fetched_at: '2026-12-18T20:30:00.000Z', permissions: { publish: 'ok', insights: 'ok' } };
  const checked = slots.map((s) => ({ ...s, profileCheckedAt: s.entry ? '2026-12-19T10:00:00+09:00' : null }));
  const gate = (over = {}) => reelGate({ slots: checked, account, inboundEnd: '2026-12-12', now, ...over });
  assert.equal(gate().ok, true);
  assert.equal(gate().items.length, 6, '認証・権限 2 つ・国内集計・リンク 2 本');
  const closed = [
    { account: null },
    { account: { ...account, fetched_at: '2026-12-09T00:00:00Z' } }, // 11 日より前の記録は認証の証拠にしない
    { account: { ...account, permissions: { publish: 'denied', insights: 'ok' } } },
    { account: { ...account, permissions: { publish: 'ok', insights: 'error' } } },
    { inboundEnd: null },
    { inboundEnd: '2026-12-05' },
    { slots: slots.map((s) => ({ ...s, profileCheckedAt: null })) }, // 実機確認の記録が無い (実データには 2026-12-18 に記録が入ったので消して確かめる)
    { slots: checked.map((s) => (s.post.id === 1200 ? { ...s, profileCheckedAt: '2027-01-22T10:00:00+09:00' } : s)) }, // 配信より後の確認
  ];
  for (const over of closed) assert.equal(gate(over).ok, false, JSON.stringify(Object.keys(over)));
  // 権限は古い記録からは読まない
  assert.deepEqual(gate(closed[1]).items.slice(0, 3).map((i) => i.ok), [false, false, false]);

  const draft = checked.map((s) => ({ ...s, post: { ...s.post, status: 'draft', posted_at: null, post_url: null, external_id: null } }));
  const book = (over = {}) => reelBookings({ slots: draft, gate: gate(), existing: [], now, ...over });
  assert.deepEqual(book().map((e) => e.post_id), [1198, 1200]);
  assert.throws(() => book({ gate: gate({ account: null }) }), /条件が揃っていません: 認証/);
  assert.throws(() => book({ now: Date.parse('2027-01-14T10:03:00Z') }), /自動繰り越し不可 #1198/);
  assert.throws(() => book({ existing: [{ post_id: 1198 }] }), /既に予約表にあります #1198/);
  assert.throws(() => book({ existing: [{ date: '2026-12-21', content_key: 'number-of-simple-lodging-facilities' }] }), /既に予約表にあります #1200/);
  assert.throws(() => book({ slots: draft.map((s) => (s.post.id === 1198 ? { ...s, post: { ...s.post, status: 'scheduled' } } : s)) }), /下書き以外/);
});

test('12月の追加地図は第一候補と分離し、他媒体、削除済み、対象外IDを含めない', () => {
  const { isDecemberMap } = require('../lib/pilot.cjs');
  const maps = posts.filter(isDecemberMap);
  assert.deepEqual(maps.map((p) => p.id), Array.from({ length: 12 }, (_, i) => 1201 + i));
  assert.equal(new Set(maps.map((p) => p.utm_url)).size, 12);
  for (const patch of [{ id: 1213 }, { platform: 'threads' }, { deleted_at: '2026-12-25' },
    { content_key: 'other' }, { domain: 'ranking' }, { post_type: 'quote_rt' }]) {
    assert.equal(isDecemberMap({ ...maps[0], ...patch }), false);
  }
});
