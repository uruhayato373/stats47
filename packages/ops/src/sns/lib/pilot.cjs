'use strict';
const { createHash } = require('node:crypto');
const { SITE_ORIGIN } = require('../../../../types/mirror/site-config.cjs');
const { buildUtmForDomain } = require('../sns-utm.cjs');

// 2026-12-15 の承認範囲。日付・本文・素材・プロフィール名は実験台帳と投稿台帳から読む。
const scope = new Map([
  [1197, 'x'],
  [1198, 'instagram'],
  [1199, 'x'],
  [1200, 'instagram'],
]);

function pilotSlots(trials, posts) {
  const slots = [];
  const seen = new Set();
  for (const trial of trials) {
    const variants = trial.variants.filter((v) => v.pilot);
    if (!variants.length) continue;
    const [v] = variants;
    const [id] = v.postIds;
    const matches = posts.filter((p) => p.id === id);
    const [post] = matches;
    const ig = trial.channel === 'instagram';
    const key = trial.metricKeys[0];
    const { proposedAt, profileLabel, text } = v.pilot;
    const [asset] = post?.assets ?? [];
    const hash = trial.inputHash.slice(0, 12);
    if (
      variants.length !== 1 ||
      v.postIds.length !== 1 ||
      !scope.has(id) ||
      !['draft', 'scheduled', 'posted'].includes(post?.status) ||
      seen.has(id) ||
      scope.get(id) !== trial.channel ||
      matches.length !== 1 ||
      post.platform !== trial.channel ||
      post.deleted_at ||
      post.approval?.state !== 'approved' ||
      v.assessment?.result !== 'keep' ||
      trial.review !== v.format ||
      v.format !== (ig ? 'video' : 'still') ||
      post.domain !== (ig ? 'ranking' : 'buzz-map') ||
      post.content_key !== (ig ? key : trial.ideaId) ||
      post.post_type !== (ig ? 'reel' : 'original') ||
      !/^[a-z0-9-]+$/.test(key) ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:00\+09:00$/.test(proposedAt) ||
      (post.status !== 'posted' && Date.parse(post.scheduled_at) !== Date.parse(proposedAt))
    ) {
      throw Error('対象ID・日時・採用・承認を確認 #' + id);
    }
    const url = buildUtmForDomain({
      canonicalUrl: SITE_ORIGIN + (ig ? '' : '/municipalities') + '/ranking/' + key,
      platform: trial.channel,
      domain: post.domain,
      pinned: false,
      domainParams: ig ? { rankingKey: key } : { ideaId: trial.ideaId },
      variant: ig ? 'profile' : v.id + '-' + hash,
    });
    if (
      post.caption !== text.replace('{{url}}', url) ||
      (ig
        ? !profileLabel || !text.includes('「' + profileLabel + '」')
        : post.utm_url !== url || !text.includes('{{url}}'))
    ) {
      throw Error('本文・計測リンク不一致 #' + id);
    }
    const file = `pilot-${trial.series}-${hash}-${v.id}.${ig ? 'mp4' : 'png'}`;
    if (
      !asset ||
      post.assets.length !== 1 ||
      asset.state !== 'archived' ||
      asset.role !== (ig ? 'video' : 'image') ||
      !/^[0-9a-f]{64}$/.test(asset.sha256) ||
      !Number.isSafeInteger(asset.bytes) ||
      asset.bytes < 1 ||
      asset.source !== '.local/r2/sns/pilot-2027-01/' + file ||
      (ig
        ? asset.drive_path !== `SNS素材/instagram/${id}/video-1.mp4`
        : !asset.r2?.key?.includes(asset.sha256))
    ) {
      throw Error('保全素材不一致 #' + id);
    }
    const entry = ig
      ? {
          date: proposedAt.slice(0, 10),
          time: proposedAt.slice(11, 16),
          type: 'reels',
          domain: post.domain,
          content_key: key,
          post_id: id,
        }
      : null;
    const videoPath = ig ? `sns/ranking/${key}/instagram/pilot-${id}-${asset.sha256}.mp4` : null;
    slots.push({ post, asset, url, proposedAt, profileLabel, entry, videoPath });
    seen.add(id);
  }
  if (seen.size !== scope.size || new Set(slots.map((s) => s.url)).size !== scope.size)
    throw Error('承認された４本と計測URLを照合できません');
  return slots;
}

function verifyBytes(asset, bytes) {
  if (bytes.length !== asset.bytes || createHash('sha256').update(bytes).digest('hex') !== asset.sha256)
    throw Error('公開用素材のサイズまたはSHA-256不一致');
}

// 旧投稿の同じ指標や、別の予約表・日時強制・翌日繰越からは配信しない。
function matchReel(slots, entry) {
  const slot = slots.find((s) => s.entry && s.post.id === entry.post_id);
  if (!slot || Object.entries(slot.entry).some(([k, v]) => entry[k] !== v))
    throw Error('限定リールの予約表不一致');
  return slot;
}

function scheduledReel(slots, entry, now) {
  const slot = matchReel(slots, entry);
  const { post, proposedAt } = slot;
  if (
    post.status !== 'scheduled' ||
    post.external_id ||
    post.post_url ||
    post.posted_at ||
    !Number.isFinite(now) ||
    now < Date.parse(proposedAt) ||
    now >= Date.parse(entry.date + 'T00:00:00+09:00') + 86400000
  )
    throw Error('未予約・配信済み、または当日の配信時間外 #' + post.id);
  return slot;
}

// 公開画面で確認した累積値だけを扱い、予約時刻や欠測から値を補わない。
function xDay7Metric(slots, { id, url, at, impressions, shares }, now) {
  const p = slots.find((s) => s.post.id === Number(id) && s.post.platform === 'x')?.post;
  if (
    !p ||
    p.status !== 'posted' ||
    !/^https:\/\/x\.com\/stats47jp373\/status\/\d+$/.test(url) ||
    url !== p.post_url?.split(/[?#]/)[0]?.replace(/\/$/, '')
  )
    throw Error('公開済みのX投稿IDとURLを照合できません');
  const fetched = Date.parse(at);
  const age = fetched - Date.parse(p.posted_at);
  if (
    !/(Z|[+-]\d\d:\d\d)$/.test(at) ||
    !Number.isFinite(age) ||
    age < 7 * 86400000 ||
    age >= 8 * 86400000 ||
    fetched > now
  )
    throw Error('実測時刻は公開168時間以上、192時間未満に限ります');
  const count = (v) => {
    if (!/^(0|[1-9]\d*)$/.test(v) || !Number.isSafeInteger(Number(v)))
      throw Error('未取得の数値は入力できません');
    return Number(v);
  };
  return {
    sns_post_id: p.id,
    platform: 'x',
    domain: p.domain,
    content_key: p.content_key,
    fetched_at: new Date(fetched).toISOString(),
    impressions: count(impressions),
    shares: count(shares),
  };
}
module.exports = { pilotSlots, matchReel, scheduledReel, verifyBytes, xDay7Metric };
