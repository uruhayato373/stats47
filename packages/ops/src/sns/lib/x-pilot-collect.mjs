import { approved, evaluate, publication, reaction, parseTraffic } from './x-pilot.mjs';
import { MEASUREMENT_REPORTS } from '../../metrics/lib/journey-ga4-reports.mjs';

export async function collect({
  posts,
  metrics,
  records,
  clock,
  withPage,
  timeline,
  detail,
  report,
}) {
  const rows = approved(posts);
  const patches = [],
    samples = [],
    inbound = [],
    errors = [];
  const plan = () => rows.map((p) => evaluate(p, metrics, records, clock()));
  const pending = plan();
  const verify = pending.filter((r) => r.verify);
  if (pending.some((r) => r.measure || r.verify)) {
    try {
      await withPage(async (page) => {
        if (verify.length) {
          try {
            const seen = await timeline(page);
            for (const { p } of verify) {
              const patch = publication(p, seen, posts, clock());
              if (!patch || patches.some((r) => r.patch.post_url === patch.post_url)) {
                errors.push('公開URL・時刻・本文を確認 #' + p.id);
                continue;
              }
              patches.push({ id: p.id, patch });
              Object.assign(p, patch);
            }
          } catch {
            errors.push('Xの公開一覧を取得できません');
          }
        }
        for (const { p, measure } of plan()) {
          if (!measure) continue;
          // 取得失敗だけを1回再試行。経過時間は取得ごとに再検査する。
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const d = await detail(page, p.post_url);
              const metric = reaction(p, d, clock());
              samples.push(metric);
              break;
            } catch {
              if (attempt) errors.push('X詳細の表示数・リポスト数・時刻を確認 #' + p.id);
            }
          }
        }
      }, true);
    } catch {
      errors.push('X専用プロファイルのログインと利用状況を確認');
    }
  }

  // 同期間の投稿をまとめて取得し、媒体・メディア・企画・案の完全一致だけを残す。
  const groups = new Map();
  for (const { p, windows, status } of plan()) {
    if (status === '反応欠測' && clock() - Date.parse(p.posted_at) < 9 * 86400000)
      errors.push('反応欠測 #' + p.id);
    for (const w of windows.filter((w) => w.collect)) {
      const key = w.days + '-' + w.periodStart;
      if (!groups.has(key)) groups.set(key, { w, targets: [] });
      groups.get(key).targets.push(p);
    }
  }
  const spec = MEASUREMENT_REPORTS['sns-inbound'];
  for (const { w, targets } of groups.values()) {
    try {
      const request = spec.request(w);
      request.dimensionFilter.andGroup.expressions.push({
        filter: {
          fieldName: 'sessionCampaignName',
          inListFilter: {
            caseSensitive: true,
            values: targets.map((p) => new URL(p.utm_url).searchParams.get('utm_campaign')),
          },
        },
      });
      const data = await report(request);
      const result = parseTraffic(data, spec, targets);
      const { days, periodStart, periodEnd } = w;
      result.forEach((item, i) =>
        inbound.push({
          ...item,
          days,
          periodStart,
          periodEnd,
          at: new Date(clock()).toISOString(),
          postedAt: targets[i].posted_at,
          url: targets[i].post_url,
        })
      );
    } catch {
      errors.push('国内GA4の認証・集計を確認 ' + w.periodStart + '〜' + w.periodEnd);
    }
  }
  return { patches, samples, inbound, errors };
}
