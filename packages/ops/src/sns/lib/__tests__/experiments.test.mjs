import { test } from 'node:test';
import assert from 'node:assert/strict';
import { experimentResults } from '../experiments.mjs';

const trial = {
  ideaId: 'map',
  inputHash: 'v1',
  variants: [
    { format: 'still', postIds: [1] },
    { format: 'video', postIds: [2] },
  ],
};
const posts = [1, 2].map((id) => ({
  id,
  platform: 'instagram',
  posted_at: '2026-11-01T00:00:00Z',
  status: 'posted',
}));
const row = (id, hour, views) => ({
  sns_post_id: id,
  platform: 'instagram',
  views,
  fetched_at: '2026-11-02T' + hour + ':00:00Z',
});
test('同一媒体と経過日の最新累積だけを使い、ゼロと未測定を分ける', () => {
  const res = experimentResults([trial], posts, [
    row(1, '08', 55),
    row(1, '07', 25),
    row(2, '09', 0),
    row(null, '10', 200),
    { ...row(2, '10', 22), platform: 'x' },
  ]);
  assert.deepEqual(
    res.map((r) => [r.age, r.paired, r.views, r.saves]),
    [
      [1, true, 55, null],
      [1, true, 0, null],
    ]
  );
});
test('未公開・削除・公開前の観測・経過日不一致・欠測を比較しない', () => {
  for (const patch of [
    { status: 'scheduled' },
    { deleted_at: '2026-11-02' },
    { posted_at: '2026-11-03' },
    { posted_at: '2026-10-20' },
    { platform: 'x' },
  ]) {
    const res = experimentResults(
      [trial],
      [posts[0], { ...posts[1], ...patch }],
      [row(1, '09', 4), row(2, '09', 4)]
    );
    assert.ok(res.every((r) => !r.paired));
  }
  assert.ok(
    experimentResults([trial], posts, [
      row(1, '09', 4),
      row(2, '09', ''),
    ]).every((r) => !r.paired)
  );
});
test('同じ投稿の複数版への登録と存在しない投稿を拒否する', () => {
  assert.throws(() => experimentResults([trial, trial], posts, []), /重複/);
  assert.throws(
    () => experimentResults([trial, { ...trial, inputHash: 'v2' }], posts, []),
    /二重割当/
  );
  assert.throws(() => experimentResults([trial], [], []), /台帳にありません/);
});

test('同形式の別案を識別し、重複IDのある企画を拒否', () => {
  const variants = ['shape', 'tiles'].map((id, i) => ({
    id,
    format: 'video',
    postIds: [i + 1],
  }));
  const res = experimentResults([{ ...trial, variants }], posts, [
    row(1, '08', 10),
    row(2, '08', 20),
  ]);
  assert.deepEqual(
    res.map((r) => [r.design, r.paired]),
    [
      ['shape', true],
      ['tiles', true],
    ]
  );
  assert.throws(
    () =>
      experimentResults(
        [{ ...trial, variants: [variants[0], variants[0]] }],
        posts,
        []
      ),
    /見本IDの重複/
  );
});

test('見出し比較は表記揺れだけの案と異なる媒体の投稿を拒否する', () => {
  const variants = trial.variants.map((v, i) => ({
    ...v,
    id: 'hook-' + i,
    format: 'video',
    headline: i ? '全国 ５５' : '全国55',
  }));
  const pair = { ...trial, channel: 'instagram', variants };
  assert.throws(() => experimentResults([pair], posts, []), /見出し/);
  variants[1].headline = 'もう一つの問い';
  assert.throws(
    () => experimentResults([{ ...pair, channel: 'x' }], posts, []),
    /媒体/
  );
  assert.equal(experimentResults([pair], posts, []).length, 2);
});

test('新旧は同じ入力版・形式で一対一。参照先や講評がない改善案は表示しない', () => {
  const originals = ['a', 'b'].map((id) => ({
    id,
    headline: id,
    format: 'still',
    postIds: [],
  }));
  const edits = originals.map((v) => ({
    ...v,
    id: 'new-' + v.id,
    headline: '改' + v.id,
    revisionOf: v.id,
    critique: '見出しを短縮',
  }));
  const check = (items) =>
    experimentResults(
      [{ ...trial, channel: 'x', variants: [...originals, ...items] }],
      [],
      []
    );
  assert.deepEqual(check(edits), []);
  assert.throws(() => check([edits[0]]), /新旧/);
  for (const bad of [
    { revisionOf: 'a' },
    { revisionOf: 'missing' },
    { format: 'video' },
    { critique: ' ' },
  ]) {
    assert.throws(() => check([edits[0], { ...edits[1], ...bad }]), /新旧/);
  }
});

test('配信実験は公開168時間以上192時間未満の最新累積を保存期間全体から選ぶ', () => {
  const plan = { ...trial, variants: [{...trial.variants[0], pilot:{}}] };
  const at = (time, views) => ({ ...row(1,'09',views), fetched_at:'2026-11-'+time+':00Z', saves:'0', shares:'' });
  const other = [at('07T23:59',5),at('09T00:00',25),at('15T07:00',40)];
  const [r] = experimentResults([plan],posts,[...other,at('08T23:59',20),at('08T00:00',10)]);
  assert.equal(r.views,40);
  assert.deepEqual(r.day7,{ fetched:'2026-11-08T23:59:00Z', views:20, impressions:null, saves:0, shares:null });
  assert.equal(experimentResults([plan],posts,other)[0].day7,null);
});
