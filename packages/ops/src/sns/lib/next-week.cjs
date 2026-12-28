'use strict';
// 12月の21本を親とする一回限りの検証。予約表を読むActionsも同じ照合を通す。
const { createHash } = require('node:crypto');
const { foodUrl } = require('./shopping-reels.cjs');
const { buildUtmUrl } = require('../sns-utm.cjs');
const { weightedLength } = require('../x-weighted-length.cjs');
const digest = (data) =>
  createHash('sha256').update(JSON.stringify(data)).digest('hex');
const dayOf = (at) =>
  new Date(Date.parse(at) + 9 * 3600000).toISOString().slice(0, 10);
const dayPlus = (day, n) =>
  new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000)
    .toISOString()
    .slice(0, 10);
// リールの冒頭の比較。予想 = predict、結末先出し = spoiler。
const OPENINGS = ['predict', 'spoiler'];
function seal(p) {
  return digest([
    p.id,
    p.platform,
    p.domain,
    p.post_type,
    p.content_key,
    p.template,
    p.scheduled_at,
    p.media_path,
    p.caption,
    p.utm_url,
    p.metric_keys,
    p.provenance_urls,
    p.assets,
    p.parent_post_id,
    p.planning,
    p.next_week.start,
    p.next_week.input,
    p.next_week.opening ?? null,
  ]);
}
function checked(p) {
  const w = p?.next_week;
  const ig = p?.platform === 'instagram',
    a = p?.assets?.[0],
    key = p?.metric_keys?.[0];
  if (
    !w ||
    !/^2027-01-(0[4-9]|1[0-4])$/.test(w.start) ||
    p.deleted_at ||
    !p.caption?.trim() ||
    p.assets?.length !== 1 ||
    a?.state !== 'archived' ||
    !Number.isSafeInteger(a.bytes) ||
    a.bytes < 1 ||
    !/^[a-f0-9]{64}$/.test(a.sha256) ||
    !/^[a-f0-9]{64}$/.test(w.input) ||
    (ig ? !OPENINGS.includes(w.opening) : w.opening !== undefined) ||
    !Number.isInteger(p.parent_post_id) ||
    !/^[a-z0-9-]+$/.test(key) ||
    p.metric_keys.length !== 1 ||
    p.planning?.batch !== w.start ||
    p.planning.preview_only !== false ||
    w.review !== seal(p)
  )
    throw Error('審査した版と違います');
  const day = dayOf(p.scheduled_at);
  const times = ig ? ['19:03'] : ['12:15', '20:00'];
  if (
    day < w.start ||
    day > dayPlus(w.start, 6) ||
    !times.some(
      (time) =>
        new Date(day + 'T' + time + ':00+09:00').toISOString() ===
        p.scheduled_at
    )
  )
    throw Error('配信枠を確認');
  if (ig) {
    if (
      p.parent_post_id < 1213 ||
      p.parent_post_id > 1217 ||
      p.post_type !== 'reel' ||
      p.domain !== 'ranking' ||
      p.content_key !== key ||
      (!key.endsWith('-consumption-quantity') &&
        !key.endsWith('-consumption-expenditure')) ||
      p.utm_url !== foodUrl ||
      !p.caption.includes('「食費」') ||
      p.caption.length > 2200 ||
      a.role !== 'video' ||
      a.mime !== 'video/mp4' ||
      a.drive_path !== 'SNS素材/instagram/' + p.id + '/video-1.mp4'
    )
      throw Error('動画・案内先を確認');
  } else {
    const url = buildUtmUrl({
      canonicalUrl: '/ranking/' + key,
      platform: 'x',
      campaign: 'buzz-map-next7-' + key,
      variant: 'map',
    });
    if (
      p.platform !== 'x' ||
      p.parent_post_id < 1197 ||
      p.parent_post_id > 1212 ||
      [1198, 1200].includes(p.parent_post_id) ||
      p.domain !== 'buzz-map' ||
      p.post_type !== 'original' ||
      p.content_key !== 'next7-' + key ||
      p.utm_url !== url ||
      !p.caption.split('\n').includes(url) ||
      weightedLength(p.caption) > 280 ||
      a.role !== 'image' ||
      a.mime !== 'image/png' ||
      !a.r2?.key?.startsWith('sns-assets/x/' + p.id + '/image-1/') ||
      p.media_path !== '.local/r2/sns/_queue/next7-' + p.id + '.png'
    )
      throw Error('地図・案内先を確認');
  }
  return day;
}
function authorize(posts, id, revision, now) {
  const p = posts.find((r) => r.id === id);
  const date = checked(p);
  if (
    p.next_week.review !== revision ||
    p.status !== 'draft' ||
    p.approval?.state !== 'pending' ||
    p.external_id ||
    p.post_url ||
    p.posted_at ||
    !(Date.parse(p.scheduled_at) > now + 15 * 60000)
  )
    throw Error('承認待ちの版と15分以上先の日時を確認');
  const active = posts.filter(
    (q) =>
      q.id !== id &&
      q.platform === p.platform &&
      !q.deleted_at &&
      ['draft', 'scheduled', 'posted'].includes(q.status)
  );
  const same = active.filter(
    (q) =>
      (q.posted_at || q.scheduled_at) &&
      dayOf(q.posted_at || q.scheduled_at) === date
  );
  if (
    active.some(
      (q) => q.content_key === p.content_key || q.caption === p.caption
    ) ||
    same.length >= (p.platform === 'x' ? 2 : 1) ||
    same.some((q) => Date.parse(q.scheduled_at) === Date.parse(p.scheduled_at))
  )
    throw Error('同じ題材・日時または１日の上限を確認');
  return {
    ...p,
    approval: {
      state: 'approved',
      by: 'owner',
      via: 'admin-next-week',
      at: new Date(now).toISOString(),
      note: revision,
    },
  };
}
function ownerApproved(p) {
  checked(p);
  return (
    p.approval?.state === 'approved' &&
    p.approval.by === 'owner' &&
    p.approval.via === 'admin-next-week' &&
    p.approval.note === p.next_week.review &&
    Date.parse(p.approval.at) < Date.parse(p.scheduled_at)
  );
}
function reelSlot(post, profileCheckedAt) {
  if (post.platform !== 'instagram' || !ownerApproved(post))
    throw Error('管理画面の承認が必要です');
  const date = dayOf(post.scheduled_at),
    asset = post.assets[0];
  return {
    post,
    asset,
    entry: {
      date,
      time: '19:03',
      type: 'reels',
      domain: 'ranking',
      content_key: post.content_key,
      post_id: post.id,
    },
    proposedAt: post.scheduled_at,
    profileLabel: '食費',
    profileCheckedAt,
    url: foodUrl,
    pagePath: '/ranking/' + post.content_key,
    videoPath:
      'sns/ranking/' +
      post.content_key +
      '/instagram/pilot-' +
      post.id +
      '-' +
      asset.sha256 +
      '.mp4',
  };
}
module.exports = {
  seal,
  checked,
  authorize,
  ownerApproved,
  reelSlot,
  dayOf,
  dayPlus,
};
