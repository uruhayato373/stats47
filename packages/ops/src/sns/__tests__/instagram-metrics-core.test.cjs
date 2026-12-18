// 意図: 投稿を出す前 (投稿 0 件) でも認証と権限を確かめられること、取得の失敗を「0 件」と取り違えないことを固定する。
const assert = require('node:assert/strict');
const test = require('node:test');
const { collectInstagram } = require('../lib/instagram-metrics-core.cjs');
const { IG_GRAPH } = require('../lib/instagram-api.cjs');
const { assertNotPublished } = require('../instagram-post-from-schedule.cjs');

const now = new Date('2027-01-22T05:30:00Z');
const fail = (code) => Object.assign(new Error(`code=${code}`), { code });
/** パスの一部で応答を決める偽の API。値が関数なら呼び、Error なら投げる */
function api(routes) {
  const calls = [];
  const fetchJson = async (url) => {
    calls.push(url);
    const [, hit] = Object.entries(routes).find(([part]) => url.includes(part)) ?? [];
    if (hit === undefined) throw fail(100);
    const value = typeof hit === 'function' ? hit(url) : hit;
    if (value instanceof Error) throw value;
    return value;
  };
  return { fetchJson, calls };
}
const user = (media_count) => ({ username: 'stats47jp', media_count, followers_count: 239, follows_count: 19 });
const run = (routes, rows = []) => {
  const { fetchJson, calls } = api(routes);
  return collectInstagram({ userId: '1', token: 't', fetchJson, now, upsertMetric: (r) => rows.push(r) }).then((r) => ({ ...r, rows, calls }));
};

test('投稿が 0 件でも、アカウントの投稿数が 0 なら認証と権限を記録して成功にする', async () => {
  const r = await run({ '/content_publishing_limit': { data: [{ quota_usage: 0 }] }, '/insights': { data: [] }, '/media?': { data: [] }, '?fields=username': user(0) });
  assert.deepEqual(r.account, { fetched_at: now.toISOString(), username: 'stats47jp', media_count: 0, followers_count: 239, follows_count: 19, permissions: { publish: 'ok', insights: 'ok' } });
  assert.equal(r.saved, 0);
  assert.ok(r.calls.every((u) => u.startsWith(IG_GRAPH)), '期限の切れる版を直接書かない');
});

test('アカウントに投稿があるのに一覧だけが空なら、取得の失敗として止める', async () => {
  await assert.rejects(run({ '/content_publishing_limit': {}, '/insights': {}, '/media?': { data: [] }, '?fields=username': user(3) }), /メディア0件/);
  // 投稿数を読めなかったときも「0 件」とはみなさない
  await assert.rejects(run({ '/content_publishing_limit': {}, '/insights': {}, '/media?': { data: [] }, '?fields=username': { username: 'stats47jp' } }), /メディア0件/);
});

test('別のアカウントとトークンの失効は、何も記録せずに止める', async () => {
  await assert.rejects(run({ '?fields=username': { username: 'someone' } }), /照合に失敗/);
  await assert.rejects(run({ '?fields=username': fail(190) }), (e) => e.code === 190);
  // 権限の確認の途中で失効が分かったときも、権限不足と取り違えない
  await assert.rejects(run({ '/content_publishing_limit': fail(190), '?fields=username': user(0) }), (e) => e.code === 190);
});

test('権限が足りないことと一時的な失敗を分けて記録する', async () => {
  const r = await run({ '/content_publishing_limit': fail(10), '/1/insights': fail(500), '/media?': { data: [] }, '?fields=username': user(0) });
  assert.deepEqual(r.account.permissions, { publish: 'denied', insights: 'error' });
});

test('リールだけ視聴の指標を足し、ほかの種類には問い合わせない', async () => {
  const insight = (url) => url.includes('ig_reels_avg_watch_time')
    ? { data: [{ name: 'ig_reels_avg_watch_time', values: [{ value: 4200 }] }, { name: 'reels_skip_rate', values: [{ value: 0.4 }] }] }
    : { data: [{ name: 'reach', values: [{ value: 50 }] }, { name: 'views', values: [{ value: 80 }] }, { name: 'saved', values: [{ value: 0 }] }, { name: 'shares', values: [{ value: 1 }] }] };
  const media = { data: [{ id: 'R1', media_product_type: 'REELS', like_count: 3, comments_count: 0 }, { id: 'F1', media_product_type: 'FEED' }] };
  const r = await run({ '/content_publishing_limit': {}, '/1/insights': {}, '/media?': media, '1/insights?metric=': insight, '?fields=username': user(2) });
  assert.deepEqual(r.rows.map((x) => [x.content_key, x.reach, x.views, x.saves, x.avg_watch_ms, x.skip_rate]), [['R1', 50, 80, 0, 4200, 0.4], ['F1', 50, 80, 0, '', '']]);
  assert.equal(r.calls.filter((u) => u.includes('ig_reels_avg_watch_time')).length, 1);
  assert.equal(r.measured, 2);
});

test('リールの視聴の指標だけが取れなくても、再生と保存の数字は残す。全件が欠測なら止める', async () => {
  const media = { data: [{ id: 'R1', media_product_type: 'REELS' }] };
  const base = { '/content_publishing_limit': {}, '/1/insights': {}, '/media?': media, '?fields=username': user(1) };
  const ok = await run({ ...base, 'ig_reels_avg_watch_time': fail(100), 'R1/insights': { data: [{ name: 'views', values: [{ value: 0 }] }] } });
  assert.deepEqual([ok.rows[0].views, ok.rows[0].avg_watch_ms], [0, ''], '明示の 0 は欠測にしない');
  await assert.rejects(run({ ...base, 'R1/insights': fail(100) }), /全件欠測/);
});

test('同じ本文の投稿が既にあれば再投稿しない。一覧を読めないときも出さない', async () => {
  const post = { id: 1198, caption: '本文A' };
  const res = (ok, body) => async () => ({ ok, json: async () => body });
  await assert.doesNotReject(assertNotPublished(post, res(true, { data: [{ id: 'm1', caption: '別の本文' }] })));
  await assert.rejects(assertNotPublished(post, res(true, { data: [{ id: 'm2', caption: '本文A' }] })), /既にあります \(media m2\)/);
  await assert.rejects(assertNotPublished(post, res(false, { error: { code: 190 } })), /一覧を読めません/);
  await assert.rejects(assertNotPublished(post, res(true, {})), /一覧を読めません/);
});
