import { jstDateOf } from '../../metrics/periods.mjs';
import {
  collectTraffic,
  checkedAds,
  needsTraffic,
  natural,
  periods,
  tag,
} from './pilot-traffic.mjs';
import { foodUrl } from './shopping-reels.cjs';
import { isReelUrl } from './ig-pilot.cjs';
const DAY = 86400000;

// 動画への直接帰属はできない。プロフィールの案内先ごとの再検証候補だけを出す。
export function verdict(social, traffic) {
  if (
    !social?.views ||
    social.saves == null ||
    social.shares == null ||
    !traffic
  )
    return '保留';
  if (!traffic.sessions) return 'プロフィールの案内を点検';
  return traffic.engaged ? '関与あり・同じ導線で再検証' : '着地先を点検';
}

export function inspectReel(slot, observations, records, now) {
  const { post, proposedAt, url } = slot;
  const key = tag({ utm_url: url });
  if (
    slot.pagePath
      ? url !== foodUrl || slot.pagePath !== '/ranking/' + post.content_key
      : key !== 'instagram|social|' + post.content_key + '|profile'
  )
    throw Error('プロフィールの計測リンク不一致');
  const seen = observations
    .filter((o) => o.id === post.id)
    .sort((a, b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt));
  const proof = seen[0] ?? null;
  for (const o of seen) {
    const at = Date.parse(o.posted_at),
      checked = Date.parse(o.checkedAt);
    if (
      o.point?.platform !== 'instagram' ||
      Number(o.point.sns_post_id) !== post.id ||
      o.point.fetched_at !== o.checkedAt ||
      o.point.content_key !== o.external_id ||
      !isReelUrl(o.post_url) ||
      !/^\d+$/.test(o.external_id) ||
      (post.external_id && post.external_id !== o.external_id) ||
      o.external_id !== proof.external_id ||
      o.posted_at !== proof.posted_at ||
      !(checked >= at && checked <= now) ||
      at < Date.parse(proposedAt) ||
      jstDateOf(at) !== slot.entry.date
    )
      throw Error('Instagram公開履歴の不一致 #' + post.id);
  }
  const start = Date.parse(proof?.posted_at ?? proposedAt);
  const check = start + 7 * DAY;
  const sample = seen.find(
    (o) =>
      Date.parse(o.checkedAt) >= check &&
      Date.parse(o.checkedAt) < check + DAY &&
      natural(o.point?.views) &&
      natural(o.point?.shares) &&
      natural(o.point?.saves)
  );
  let social = null;
  if (sample) {
    const m = sample.point;
    const n = (v) => (natural(v) ? Number(v) : null);
    const decimal = (v) =>
      /^\d+(\.\d+)?$/.test(v) && Number.isFinite(+v) ? +v : null;
    const skip = decimal(m.skip_rate);
    social = {
      fetched: sample.checkedAt,
      views: n(m.views),
      reach: n(m.reach),
      likes: n(m.likes),
      comments: n(m.comments),
      shares: n(m.shares),
      saves: n(m.saves),
      avgWatchMs: decimal(m.avg_watch_ms),
      skipRate: skip != null && skip <= 100 ? skip : null,
    };
  }
  const windows = periods(start).map((w) => {
    const r =
      proof &&
      records.find(
        (r) =>
          r.id === post.id &&
          r.pagePath === slot.pagePath &&
          r.key === key &&
          r.days === w.days &&
          r.postedAt === proof.posted_at &&
          r.url === proof.post_url &&
          r.periodStart === w.periodStart &&
          r.periodEnd === w.periodEnd
      );
    const traffic = r?.traffic ?? null;
    if (
      r &&
      (!(Date.parse(r.at) <= now) ||
        jstDateOf(r.at) < w.due ||
        (traffic &&
          (![traffic.sessions, traffic.engaged, traffic.views].every(
            (v) => Number.isSafeInteger(v) && v >= 0
          ) ||
            traffic.engaged > traffic.sessions)))
    )
      throw Error('Instagram国内集計が不正');
    const today = jstDateOf(now);
    const collect = !!proof && needsTraffic(r, today, w.due);
    return {
      ...w,
      collect,
      traffic,
      ads: checkedAds(r?.ads),
      adsFailed: !!r?.adsFailed,
      at: r?.at,
      verdict: verdict(social, traffic),
      state: traffic
        ? '取得済み'
        : r
          ? '該当行なし'
          : today < w.due
            ? '集計待ち'
            : '未取得',
    };
  });
  const status = !proof
    ? now < start
      ? '予約済み・公開待ち'
      : '公開未確認'
    : social
      ? '反応取得済み'
      : now < check
        ? '公開確認済み'
        : now < check + DAY
          ? '反応取得待ち'
          : '反応欠測';
  return {
    id: post.id,
    proposedAt,
    url,
    proof,
    social,
    windows,
    check,
    status,
  };
}

// 取り直すのは計測のみ。金曜などの定期実行が遅れたときはその終了を待つ。
export function retryAction(rows, runs, now) {
  if (
    !rows.some(
      (r) =>
        r.status === '反応取得待ち' ||
        (r.status === '公開未確認' &&
          now >= Date.parse(r.proposedAt) &&
          now < Date.parse(r.proposedAt) + DAY)
    )
  )
    return 'none';
  if (runs.some((r) => r.status !== 'completed')) return 'wait';
  if (
    runs.some(
      (r) =>
        r.event === 'workflow_dispatch' &&
        jstDateOf(r.createdAt) === jstDateOf(now)
    )
  )
    return 'none';
  return 'measure';
}

export async function reviewReels({
  slots,
  observations,
  records,
  clock,
  report,
}) {
  const groups = new Map();
  const errors = [];
  const rows = () =>
    slots.map((slot) => inspectReel(slot, observations, records, clock()));
  const pending = rows();
  for (const [index, r] of pending.entries()) {
    if (
      r.status === '公開未確認' ||
      r.status === '反応取得待ち' ||
      (r.status === '反応欠測' && clock() < r.check + 2 * DAY)
    )
      errors.push(r.status + ' #' + r.id);
    for (const w of r.windows.filter((w) => w.collect)) {
      const pagePath = slots[index].pagePath;
      const key = w.days + '-' + w.periodStart + (pagePath ?? '');
      if (!groups.has(key)) groups.set(key, { w, targets: [], pagePath });
      groups
        .get(key)
        .targets.push({
          ...slots[index].post,
          ...r.proof,
          utm_url: r.url,
          priorTraffic: w.traffic,
        });
    }
  }
  const result = await collectTraffic(groups, report, clock);
  const updated = [...result.inbound, ...records];
  return {
    records: updated,
    errors: [...errors, ...result.errors],
    rows: slots.map((slot) =>
      inspectReel(slot, observations, updated, clock())
    ),
  };
}
