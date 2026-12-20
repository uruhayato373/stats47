'use strict';
const { IG_USERNAME } = require('./instagram-api.cjs');
const { shortcodeOf } = require('../ig-ledger-core.cjs');

const pilotDay = (day) => day >= '2026-12-21' && day <= '2027-01-13';
const caption = (s) =>
  String(s || '')
    .normalize('NFC')
    .replace(/\r\n/g, '\n')
    .trim();
const isReelUrl = (url) =>
  /^https:\/\/(?:www\.)?instagram\.com\/(?:reel|p)\/[\w-]+\/?$/.test(url);

// media_publish の応答は受付の証拠。公開は @stats47jp のメディアにある時刻と本文で確定する。
// 既にIDがある場合は別IDへ付け替えない。応答を取り逃した場合も再送はしない。
function confirmReel(slot, media, posts, now) {
  const { post, entry, proposedAt } = slot;
  if (
    !entry ||
    post.platform !== 'instagram' ||
    post.approval?.state !== 'approved' ||
    post.deleted_at ||
    !['scheduled', 'posted'].includes(post.status) ||
    !caption(post.caption)
  )
    return null;
  const matches = media.filter(
    (m) => caption(m.caption) === caption(post.caption)
  );
  if (matches.length !== 1) return null;
  const [m] = matches;
  const at = Date.parse(m.timestamp);
  const start = Date.parse(proposedAt);
  if (
    typeof m.id !== 'string' ||
    !/^\d+$/.test(m.id) ||
    !isReelUrl(m.permalink) ||
    (m.media_product_type && m.media_product_type !== 'REELS') ||
    (!post.external_id &&
      !m.media_product_type &&
      !m.permalink.includes('/reel/')) ||
    !Number.isFinite(at) ||
    at < start ||
    at > now ||
    at >= Date.parse(entry.date + 'T00:00:00+09:00') + 86400000 ||
    (post.external_id && post.external_id !== m.id) ||
    (post.post_url &&
      shortcodeOf(post.post_url) !== shortcodeOf(m.permalink)) ||
    posts.some(
      (p) =>
        p.id !== post.id &&
        p.platform === 'instagram' &&
        (p.external_id === m.id ||
          shortcodeOf(p.post_url) === shortcodeOf(m.permalink))
    )
  )
    return null;
  return {
    status: 'posted',
    external_id: m.id,
    post_url: m.permalink,
    posted_at: new Date(at).toISOString(),
  };
}

function weeklyProof(slots, posts, media, account, metrics) {
  const checked = Date.parse(account.fetched_at);
  if (account.username !== IG_USERNAME || !Number.isFinite(checked))
    throw Error('Instagramのアカウントと取得時刻を確認');
  const proofs = [],
    errors = [],
    patches = [];
  for (const slot of slots) {
    const { post: p, entry } = slot;
    if (!entry || checked < Date.parse(slot.proposedAt)) continue;
    const patch = confirmReel(slot, media, posts, checked);
    if (!patch) {
      errors.push('本人の公開一覧と本文・時刻・URLを照合できません #' + p.id);
      continue;
    }
    const point = metrics.filter(
      (r) =>
        r.platform === 'instagram' &&
        r.content_key === patch.external_id &&
        r.fetched_at === account.fetched_at &&
        (!r.sns_post_id || Number(r.sns_post_id) === p.id)
    );
    if (point.length !== 1) {
      errors.push('計測行の重複または欠落 #' + p.id);
      continue;
    }
    const first = Object.entries(patch).some(([k, v]) => p[k] !== v);
    if (first) patches.push({ id: p.id, patch });
    proofs.push({ id: p.id, ...patch, checkedAt: account.fetched_at });
  }
  return { proofs, errors, patches };
}

// 配信を試みたかどうかが不明なときも送信を繰り返さない。
function eveningCheck({ day, now, slots, entries, posted, runs }) {
  if (day < '2026-12-20' || day > '2026-12-26') return '期間外';
  const due = slots.filter((s) => s.entry?.date === day);
  if (!entries.length && !due.length) return '予約なし';
  if (entries.length !== 1 || due.length !== 1)
    throw Error('当日の予約表と台帳が不一致');
  const [{ post, proposedAt, profileCheckedAt }] = due;
  if (post.id !== entries[0].post_id || post.approval?.state !== 'approved')
    throw Error('予約ID・承認を確認');
  if (posted || post.status === 'posted') return '配信記録あり #' + post.id;
  const start = Date.parse(proposedAt);
  if (!(
    now >= Date.parse(day + 'T20:00:00+09:00') &&
    now < Date.parse(day + 'T22:00:00+09:00')
  ))
    return '確認時間外';
  require('./pilot.cjs').scheduledReel(due, entries[0], now);
  if (!(Date.parse(profileCheckedAt) < start))
    throw Error('プロフィール未確認');
  if (
    !runs.length ||
    runs.some(
      (r) =>
        r.status !== 'completed' ||
        !Number.isFinite(Date.parse(r.startedAt)) ||
        !Number.isFinite(Date.parse(r.createdAt))
    )
  )
    return '実行中または履歴不明';
  const attempt = runs.find(
    (r) => Math.max(Date.parse(r.startedAt), Date.parse(r.createdAt)) >= start
  );
  return attempt ? '起動済み・配信記録を確認 ' + attempt.conclusion : '未起動';
}

module.exports = {
  pilotDay,
  confirmReel,
  weeklyProof,
  isReelUrl,
  caption,
  eveningCheck,
};
