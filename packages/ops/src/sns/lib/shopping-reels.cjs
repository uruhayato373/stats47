'use strict';
const { createHash } = require('node:crypto');
const { buildUtmUrl } = require('../sns-utm.cjs');
const { pilotSlots } = require('./pilot.cjs');

// アプリの「食費」1リンクを共有。各順位表を実際に開いたセッションだけを題材別に数える。
const foodUrl = buildUtmUrl({
  canonicalUrl: '/survey/kakei-chousa',
  platform: 'instagram',
  campaign: 'kakei-dec26',
  variant: 'profile',
});
function reviewedHash(p) {
  return createHash('sha256')
    .update(
      JSON.stringify([
        p.id,
        p.content_key,
        p.caption,
        p.scheduled_at,
        p.assets[0].sha256,
        foodUrl,
      ])
    )
    .digest('hex');
}
function shoppingSlots(ledger, posts, liveOnly = false) {
  const series = ledger.shopping;
  if (!series) return [];
  if (
    series.reviews.length !== 5 ||
    new Set(series.reviews.map((r) => r.id)).size !== 5
  )
    throw Error('食費の審査対象を確認');
  return series.reviews
    .map(({ id, hash }, i) => {
      const date = '2026-12-' + (22 + i);
      const proposedAt = date + 'T19:03:00+09:00';
      const rows = posts.filter((p) => p.id === id);
      const [post] = rows;
      if (
        liveOnly &&
        (post?.deleted_at ||
          post?.approval?.state !== 'approved' ||
          !['scheduled', 'posted'].includes(post?.status))
      )
        return null;
      const asset = post?.assets?.[0];
      if (
        rows.length !== 1 ||
        id !== 1213 + i ||
        post.platform !== 'instagram' ||
        post.post_type !== 'reel' ||
        post.domain !== 'ranking' ||
        post.template !== 'ranking-reversal' ||
        !/^[-a-z]+-consumption-(quantity|expenditure)$/.test(
          post.content_key
        ) ||
        !post.caption?.includes('「食費」') ||
        post.utm_url !== foodUrl ||
        post.assets?.length !== 1 ||
        asset?.role !== 'video' ||
        asset.mime !== 'video/mp4' ||
        asset.state !== 'archived' ||
        asset.drive_path !== 'SNS素材/instagram/' + id + '/video-1.mp4' ||
        !/^[a-f0-9]{64}$/.test(asset.sha256) ||
        !Number.isSafeInteger(asset.bytes) ||
        asset.bytes < 1 ||
        Date.parse(post.scheduled_at) !== Date.parse(proposedAt) ||
        hash !== reviewedHash(post)
      )
        throw Error('動画・本文・日時を再審査 #' + id);
      const entry = {
        date,
        time: '19:03',
        type: 'reels',
        domain: post.domain,
        content_key: post.content_key,
        post_id: id,
      };
      return {
        post,
        asset,
        proposedAt,
        entry,
        profileLabel: '食費',
        profileCheckedAt: series.profileCheckedAt,
        url: foodUrl,
        pagePath: '/ranking/' + post.content_key,
        videoPath:
          'sns/ranking/' +
          post.content_key +
          '/instagram/pilot-' +
          id +
          '-' +
          asset.sha256 +
          '.mp4',
      };
    })
    .filter(Boolean);
}
function reelSlots(ledger, posts) {
  const base = pilotSlots(ledger.trials, posts).filter((s) => s.entry);
  // 未承認の下書きは公開照合・再取得・効果判定からも除く。
  const extra = shoppingSlots(ledger, posts, true);
  return [...base, ...extra];
}
function approvedShopping(ledger, posts) {
  const slots = shoppingSlots(ledger, posts).filter(
    ({ post }) =>
      post.status === 'draft' &&
      !post.deleted_at &&
      post.approval?.state === 'approved'
  );
  if (!slots.length) throw Error('承認済みの食費の下書きがありません');
  return slots;
}
module.exports = {
  foodUrl,
  reviewedHash,
  shoppingSlots,
  reelSlots,
  approvedShopping,
};
