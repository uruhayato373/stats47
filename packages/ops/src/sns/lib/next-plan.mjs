import fs from 'node:fs';
import { datasetDir } from '../../../../../config/datasets.mjs';
import { readByRange } from '../sns-metrics-store.cjs';
import { approved, evaluate } from './x-pilot.mjs';
import { history } from './x-pilot-history.mjs';
import { inspectReel } from './ig-review.mjs';
import { reelSlots } from './shopping-reels.cjs';
import { dayOf, dayPlus, seal, checked } from './next-week.cjs';
import { jstDateOf } from '../../metrics/periods.mjs';

export function evidence(ledger, posts, now) {
  const dir = datasetDir('sns.metric-snapshots');
  const { records } = history(dir);
  const metrics = readByRange('2026-12-20', jstDateOf(now));
  const file = fs
    .readdirSync(dir)
    .sort()
    .reverse()
    .map((d) => dir + '/' + d + '/ig-review.json')
    .find((f) => fs.existsSync(f));
  const ig = file
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : { observations: [], records: [] };
  const result = (id, r, exposure, shares) => ({
    id,
    verified: !!(r.proof || r.posted),
    exposure: Number(exposure),
    shares: Number(shares),
    w: r.windows.find((w) => w.days === 7),
  });
  return [
    ...approved(posts).map((p) => {
      const r = evaluate(p, metrics, records, now);
      return result(p.id, r, r.social?.impressions, r.social?.shares);
    }),
    ...reelSlots(ledger, posts).map((slot) => {
      const r = inspectReel(slot, ig.observations, ig.records, now);
      return result(slot.post.id, r, r.social?.views, r.social?.shares);
    }),
  ];
}
export function assessWeek(rows, now) {
  const today = jstDateOf(now);
  if (
    rows.length !== 21 ||
    Array.from({ length: 21 }, (_, i) => 1197 + i).some(
      (id) => !rows.some((r) => r.id === id)
    )
  )
    throw Error('元の21本を確認');
  // 反応は168〜192時間。該当行なしは既存の再取得が終わるのを待つ。
  const done = rows.filter(
    ({ verified, w }) =>
      verified &&
      w?.at &&
      Date.parse(w.at) <= now &&
      today >= w.due &&
      !w.collect &&
      !w.adsFailed &&
      ((w.traffic && (w.ads || (!w.traffic.sessions && !w.traffic.views))) ||
        (today >= dayPlus(w.due, 3) && jstDateOf(w.at) >= dayPlus(w.due, 3)))
  );
  const valid = done.filter(
    (r) => r.exposure > 0 && Number.isFinite(r.shares) && r.shares >= 0
  );
  return {
    ready: done.length === 21 && today >= '2027-01-03' && today <= '2027-01-13',
    count: done.length,
    valid,
  };
}
function score(r) {
  const { ads, traffic } = r.w;
  // 予約の可否と切り離す。直接収益の再検証 → 関与 → 共有率。欠測には実測ゼロを補わない。
  const qualified =
    traffic?.engaged >= 3 && ads?.impressions > 0 && ads?.yen > 0;
  return [
    qualified ? 1 : 0,
    qualified ? ads.yen : -1,
    traffic?.engaged ?? -1,
    r.shares / r.exposure,
    r.exposure,
  ];
}
export function choose(valid, candidates, posts, start) {
  const queue = [];
  const byParent = new Map(valid.map((r) => [r.id, r]));
  for (const ig of [false, true]) {
    const options = candidates.filter(
      (t) =>
        t.ig === ig &&
        byParent.has(t.parent) &&
        !posts.some(
          (p) =>
            p.platform === (ig ? 'instagram' : 'x') &&
            !p.deleted_at &&
            p.status !== 'deleted' &&
            (p.content_key === t.content_key || p.metric_keys?.includes(t.key))
        )
    );
    options.sort((a, b) => {
      const left = score(byParent.get(a.parent)),
        right = score(byParent.get(b.parent));
      for (let i = 0; i < left.length; i++)
        if (left[i] !== right[i]) return right[i] - left[i];
      return a.key.localeCompare(b.key);
    });
    const times = ig ? ['19:03'] : ['12:15', '20:00'];
    const used = new Set(),
      labels = new Set();
    for (let day = 0; day < 7; day++) {
      const date = dayPlus(start, day);
      const booked = posts.filter(
        (p) =>
          p.platform === (ig ? 'instagram' : 'x') &&
          !p.deleted_at &&
          p.status !== 'deleted' &&
          (p.posted_at || p.scheduled_at) &&
          dayOf(p.posted_at || p.scheduled_at) === date
      );
      let left = times.length - booked.length;
      for (const time of times) {
        const scheduled_at = new Date(
          date + 'T' + time + ':00+09:00'
        ).toISOString();
        if (
          left <= 0 ||
          booked.some(
            (p) => Date.parse(p.scheduled_at) === Date.parse(scheduled_at)
          )
        )
          continue;
        const choices = options.filter(
          (t) => !labels.has(t.title) && !queue.some((q) => q.key === t.key)
        );
        const item = choices.find((t) => !used.has(t.parent)) ?? choices[0];
        if (!item) break;
        used.add(item.parent);
        labels.add(item.title);
        left--;
        const r = byParent.get(item.parent);
        const reason =
          (score(r)[0] ? '収益の再検証' : '探索案') +
          '　#' +
          r.id +
          '　共有 ' +
          r.shares +
          '／' +
          r.exposure +
          '・関与 ' +
          (r.w.traffic?.engaged ?? '未取得') +
          '・' +
          (ig ? '共用リンク' : '投稿リンク') +
          '収益 ' +
          (r.w.ads ? '¥' + r.w.ads.yen : '未取得');
        queue.push({ ...item, scheduled_at, reason });
      }
    }
  }
  return assignOpenings(
    queue.sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))
  );
}
// 日付順に予想と結末先出しを交互に置く。首位が最初の年に戻る題材は結末を先に出せないので予想にする。
export function assignOpenings(queue) {
  let n = 0;
  return queue.map((item) => {
    if (!item.ig) return item;
    const opening =
      n++ % 2 === 1 && item.openings.spoiler ? 'spoiler' : 'predict';
    return {
      ...item,
      opening,
      props: { ...item.props, hook: item.openings[opening] },
    };
  });
}
export function draft(t, id, asset, start, now) {
  const stamp = new Date(now).toISOString();
  const p = {
    id,
    created_at: stamp,
    updated_at: stamp,
    platform: t.ig ? 'instagram' : 'x',
    post_type: t.ig ? 'reel' : 'original',
    domain: t.ig ? 'ranking' : 'buzz-map',
    template: t.ig ? 'ranking-reversal' : 'number',
    metric_keys: [t.key],
    content_key: t.content_key,
    caption: t.caption,
    utm_url: t.utm_url,
    has_link: t.ig ? 0 : 1,
    media_path: t.ig ? null : '.local/r2/sns/_queue/next7-' + id + '.png',
    provenance_urls: t.provenance_urls,
    parent_post_id: t.parent,
    scheduled_at: t.scheduled_at,
    assets: [asset],
    status: 'draft',
    approval: { state: 'pending' },
    planning: {
      origin: 'new-format',
      batch: start,
      title: t.title,
      preview_only: false,
      note: t.reason,
    },
    next_week: {
      start,
      input: t.input,
      ...(t.ig ? { opening: t.opening } : {}),
    },
  };
  p.next_week.review = seal(p);
  checked(p);
  return p;
}
