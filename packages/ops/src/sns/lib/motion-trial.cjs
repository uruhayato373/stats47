'use strict';
// 2027-01-04〜17 の見せ方の実験 (28作品)。Instagram の動画・画像を、承認した台帳の行と素材だけで配信する。
const { dayOf } = require('./next-week.cjs');

const BATCH = '2027-01-04';
// 最初の2本 (動画と画像) は実際の送信を確かめるため 12/29 に前倒しした (2026-12-29 オーナー指示)。
const FIRST_DAY = '2026-12-29';
const LAST_DAY = '2027-01-17';
// 自動実行は 12:03・19:03 の予定より早く動くことがある (2026-12-23 は 18:48)。余裕を持って前に置く。
// 07:00 は 12/29 の動画だけが使う。
const TIMES = ['07:00', '10:00', '17:00'];

const isMotion = (p) => p?.planning?.batch === BATCH && Boolean(p.content_key?.startsWith('motion-'));

function motionSlot(post, profileCheckedAt) {
  const asset = post.assets?.[0];
  const reel = post.post_type === 'reel';
  const date = dayOf(post.scheduled_at);
  const time = TIMES.find((t) => Date.parse(`${date}T${t}:00+09:00`) === Date.parse(post.scheduled_at));
  if (
    !isMotion(post) ||
    post.platform !== 'instagram' ||
    post.deleted_at ||
    post.approval?.state !== 'approved' ||
    post.approval.by !== 'owner' ||
    !post.caption?.includes('「統計で見る都道府県」') ||
    date < FIRST_DAY ||
    date > LAST_DAY ||
    !time ||
    post.assets?.length !== 1 ||
    asset.state !== 'archived' ||
    asset.mime !== (reel ? 'video/mp4' : 'image/png') ||
    !/^[a-f0-9]{64}$/.test(asset.sha256)
  )
    throw Error('承認・日時・素材を確認 #' + post.id);
  return {
    post,
    asset,
    entry: { date, time, type: reel ? 'reels' : 'image', domain: post.domain, content_key: post.content_key, post_id: post.id },
    proposedAt: post.scheduled_at,
    profileLabel: '統計で見る都道府県',
    profileCheckedAt,
    videoPath: `sns/${post.domain}/${post.content_key}/instagram/${post.id}-${asset.sha256}.${reel ? 'mp4' : 'png'}`,
  };
}

module.exports = { BATCH, TIMES, isMotion, motionSlot };
