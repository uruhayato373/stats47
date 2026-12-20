// X 地図実験。予約から公開は推定しない。X は経過時間、GA4 は日本の暦日。
import { addDays, isoWeekOf, isoWeekRange, jstDateOf } from '../../metrics/periods.mjs';
import { isDecemberMap, xDay7Metric } from './pilot.cjs';

const DAY = 86400000;
const own = /^https:\/\/x\.com\/stats47jp373\/status\/\d+$/;
export const inPilot = (p) => p.id === 1197 || p.id === 1199 || isDecemberMap(p);
export const activeDay = (day) => day >= '2026-12-20' && day <= '2027-01-13';

function tag(p) {
  try {
    const u = new URL(p.utm_url);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
    if (!keys.every((k) => u.searchParams.getAll(k).length === 1)) return null;
    return keys.map((k) => u.searchParams.get(k)).join('|');
  } catch {
    return null;
  }
}

/**
 * @typedef {{id:number, platform:string, domain:string|null, post_type:string|null, status:string,
 *   content_key:string|null, caption:string|null, approval?:{state:string}, utm_url:string|null,
 *   scheduled_at:string|null, posted_at:string|null, post_url:string|null, deleted_at:string|null}} PilotRow
 */

/** @template {PilotRow} T
 * @param {T[]} posts
 * @returns {T[]}
 */
export function approved(posts) {
  const rows = posts.filter(inPilot).sort((a, b) => a.id - b.id);
  if (rows.length !== 14 || new Set(rows.map((p) => p.id)).size !== 14)
    throw Error('X地図14件のIDを確認');
  const used = new Map();
  for (const post of posts) {
    const key = tag(post);
    if (key) used.set(key, (used.get(key) ?? 0) + 1);
  }
  for (const p of rows) {
    const key = tag(p);
    const time = Date.parse(p.scheduled_at);
    if (
      p.platform !== 'x' ||
      p.domain !== 'buzz-map' ||
      p.post_type !== 'original' ||
      p.deleted_at ||
      p.approval?.state !== 'approved' ||
      !['posted', 'scheduled'].includes(p.status) ||
      !Number.isFinite(time) ||
      jstDateOf(time) < '2026-12-20' ||
      jstDateOf(time) > '2026-12-26' ||
      !key?.startsWith('x|social|buzz-map-' + p.content_key + '|') ||
      !/\|[a-zA-Z0-9_-]+$/.test(key) ||
      !p.utm_url.startsWith('https://stats47.jp/') ||
      !p.caption?.split(/\s+/).includes(p.utm_url) ||
      used.get(key) !== 1 ||
      (p.status === 'posted'
        ? !own.test(p.post_url) ||
          !Number.isFinite(Date.parse(p.posted_at)) ||
          Date.parse(p.posted_at) < time - 120000 ||
          Date.parse(p.posted_at) >= time + DAY ||
          posts.some((q) => q.id !== p.id && q.post_url?.split(/[?#]/)[0] === p.post_url)
        : p.post_url || p.posted_at)
    )
      throw Error('X地図の承認・時刻・URL・計測リンクを確認 #' + p.id);
  }
  return rows;
}

const intro = (s) =>
  s
    .normalize('NFC')
    .trim()
    .split(/\n/)
    .map((x) => x.replace(/[\s\u200b-\u200d\ufeff]/g, ''))
    .filter(Boolean)
    .slice(0, 2)
    .join('\n');
export function publication(p, timeline, posts, now) {
  const scheduled = Date.parse(p.scheduled_at);
  if (p.status !== 'scheduled' || now < scheduled) return null;
  const matches = timeline.filter((t) => {
    const time = Date.parse(t.publishedAt);
    return (
      own.test('https://x.com' + t.href) &&
      time >= scheduled - 120000 &&
      time < scheduled + DAY &&
      time <= now &&
      intro(t.text) === intro(p.caption)
    );
  });
  if (matches.length !== 1) return null;
  const [t] = matches;
  const post_url = 'https://x.com' + t.href;
  if (posts.some((q) => q.post_url?.split(/[?#]/)[0] === post_url)) return null;
  return { status: 'posted', post_url, posted_at: new Date(t.publishedAt).toISOString() };
}

// ボタンの読み上げ用ラベルにある明示的な 0 は有効。省略表示や空欄は補わない。
function count(label, unit) {
  const m = label?.trim().match(/^(0|[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)\s*(?:件の)?(.+)$/);
  if (!m || !unit.test(m[2])) return null;
  const value = Number(m[1].replaceAll(',', ''));
  return Number.isSafeInteger(value) ? value : null;
}

export function reaction(p, detail, now) {
  if (
    Date.parse(detail.publishedAt) !== Date.parse(p.posted_at) ||
    intro(detail.text) !== intro(p.caption)
  )
    throw Error('本文・時刻の不一致');
  const metric = xDay7Metric(
    [{ post: p }],
    {
      id: p.id,
      url: detail.url,
      at: detail.at,
      impressions: count(detail.views, /^(表示|[Vv]iews?)$/),
      shares: count(detail.reposts, /^(リポスト|[Rr]eposts?\b)/),
    },
    now
  );
  return {
    ...metric,
    likes: count(detail.likes, /^(いいね|[Ll]ikes?\b)/),
    comments: count(detail.replies, /^(返信|[Rr]epl(?:y|ies)\b)/),
    saves: count(detail.bookmarks, /^(ブックマーク|[Bb]ookmarks?\b)/),
  };
}

export function periods(postedAt) {
  const day = jstDateOf(postedAt);
  const end = addDays(isoWeekRange(isoWeekOf(day)).sunday, 6);
  return [
    { days: 7, periodStart: day, periodEnd: addDays(day, 6), due: addDays(day, 8) },
    { days: 28, periodStart: addDays(end, -27), periodEnd: end, due: addDays(end, 7) },
  ];
}

const natural = (v) => /^(0|[1-9]\d*)$/.test(v) && Number.isSafeInteger(Number(v));
export function parseTraffic(data, report, targets) {
  const meta = data.metadata;
  const rows = data.rows ?? [];
  if (
    meta?.timeZone !== 'Asia/Tokyo' ||
    meta.subjectToThresholding ||
    meta.dataLossFromOtherRow ||
    meta.samplingMetadatas?.length ||
    (data.rowCount ?? 0) !== rows.length ||
    data.dimensionHeaders?.map((h) => h.name).join() !== report.dims.join() ||
    data.metricHeaders?.map((h) => h.name).join() !== report.metrics.join()
  )
    throw Error('GA4集計が不完全です');
  const result = new Map();
  for (const r of rows) {
    const key = r.dimensionValues.map((v) => v.value).join('|');
    const values = r.metricValues.map((v) => v.value);
    if (result.has(key) || values.length !== 3 || !values.every(natural))
      throw Error('GA4の重複・異常値');
    const [sessions, engaged, views] = values.map(Number);
    if (engaged > sessions) throw Error('GA4の関与数が不正');
    result.set(key, { sessions, engaged, views });
  }
  return targets.map((p) => ({ id: p.id, key: tag(p), traffic: result.get(tag(p)) ?? null }));
}

export function assess(social, traffic) {
  if (!social || !traffic || !social.impressions) return '保留';
  if (!traffic.sessions) return '案内リンクを点検';
  return traffic.engaged ? '関与あり・再現性を確認' : '着地先を点検';
}

export function sampleFor(p, records, w) {
  const key = tag(p);
  if (!key || !own.test(p.post_url)) return null;
  const sample = records.find(
    (r) =>
      r.id === p.id &&
      r.key === key &&
      r.periodStart === w.periodStart &&
      r.periodEnd === w.periodEnd &&
      r.days === w.days &&
      r.postedAt === p.posted_at &&
      r.url === p.post_url
  );
  if (
    sample &&
    (!Number.isFinite(Date.parse(sample.at)) ||
      jstDateOf(sample.at) < w.due ||
      (sample.traffic !== null &&
        (![sample.traffic.sessions, sample.traffic.engaged, sample.traffic.views].every(
          (v) => Number.isSafeInteger(v) && v >= 0
        ) ||
          sample.traffic.engaged > sample.traffic.sessions)))
  )
    throw Error('国内GA4の記録を確認 #' + p.id);
  return sample ?? null;
}

export function evaluate(p, metrics, records, now) {
  const posted =
    p.status === 'posted' && own.test(p.post_url) && Number.isFinite(Date.parse(p.posted_at));
  const start = posted ? Date.parse(p.posted_at) : Date.parse(p.scheduled_at);
  const check = start + 7 * DAY;
  const social = posted
    ? metrics
        .filter(
          (r) =>
            +r.sns_post_id === p.id &&
            r.platform === 'x' &&
            Date.parse(r.fetched_at) >= check &&
            Date.parse(r.fetched_at) < check + DAY &&
            Date.parse(r.fetched_at) <= now &&
            natural(r.impressions) &&
            natural(r.shares)
        )
        .sort((a, b) => Date.parse(b.fetched_at) - Date.parse(a.fetched_at))[0]
    : null;
  const windows = periods(start).map((w) => {
    const sample = posted ? sampleFor(p, records, w) : null;
    const traffic = sample?.traffic ?? null;
    const due = posted && jstDateOf(now) >= w.due;
    const collect =
      due &&
      !traffic &&
      (!sample || (jstDateOf(now) > jstDateOf(sample.at) && jstDateOf(now) <= addDays(w.due, 3)));
    return {
      ...w,
      traffic,
      collect,
      at: sample?.at,
      verdict: assess(social && { impressions: Number(social.impressions) }, traffic),
      state: traffic ? '取得済み' : sample ? '該当行なし' : due ? '未取得' : '集計待ち',
    };
  });
  return {
    p,
    posted,
    check,
    social,
    windows,
    verify: !posted && p.status === 'scheduled' && now >= start && now < start + 8 * DAY,
    measure: posted && !social && now >= check && now < check + DAY,
    status: !posted
      ? now < start
        ? '予約済み'
        : '公開未確認'
      : social
        ? '反応取得済み'
        : now < check
          ? '公開確認済み'
          : now < check + DAY
            ? '反応取得待ち'
            : '反応欠測',
  };
}
