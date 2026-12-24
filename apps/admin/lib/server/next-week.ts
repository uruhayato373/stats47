import 'server-only';
import { datasetPath } from '../../../../config/datasets.mjs';
import { checked } from '../../../../packages/ops/src/sns/lib/next-week.cjs';
import { assessWeek } from '../../../../packages/ops/src/sns/lib/next-plan.mjs';
import type { ImpactRow } from '../sns-impact';
import type { WeekCard } from '@/components/sns/next-week';
import { assetUrl } from './post-trace';
import { loadAll } from './posts-store';
import { readJson } from './state-io';
const stamp = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
export function nextWeek(rows: ImpactRow[]) {
  try {
    const now = Date.now();
    const { count } = assessWeek(
      rows.map((r) => ({
        id: r.id,
        verified: !!r.url,
        w: r.windows.find((w) => w.days === 7),
        exposure: r.social?.exposure,
        shares: r.social?.shares,
      })),
      now
    );
    const total = readJson<{ nextTopics: unknown[] }>(
      datasetPath('sns.experiments')
    ).nextTopics.length;
    const items = loadAll()
      .filter((p) => p.next_week && !p.deleted_at)
      .map((p): WeekCard => {
        checked(p);
        const asset = assetUrl(p.id, p.assets![0]);
        if (!asset) throw Error('素材の確認');
        const state = p.approval?.state;
        const week = p.next_week as { review: string; opening?: string };
        return {
          id: p.id,
          revision: week.review,
          opening:
            week.opening === 'spoiler'
              ? '結末先出し'
              : week.opening === 'predict'
                ? '予想'
                : undefined,
          asset,
          ig: p.platform === 'instagram',
          time: stamp.format(new Date(p.scheduled_at!)),
          title: p.planning!.title,
          note: p.planning!.note,
          caption: p.caption!,
          parent: Number(p.parent_post_id),
          url:
            p.platform === 'instagram'
              ? new URL('/ranking/' + p.content_key, p.utm_url!).href
              : p.utm_url!.split('?')[0],
          status:
            p.status === 'posted'
              ? '公開済み'
              : p.status === 'scheduled'
                ? '予約済み'
                : state === 'approved'
                  ? '予約結果を確認・再送禁止'
                  : state === 'rejected'
                    ? '見送り'
                    : Date.parse(p.scheduled_at!) <= now + 900000
                      ? '受付終了'
                      : '承認待ち',
        };
      });
    return { count, total, items };
  } catch {
    return {
      items: [],
      count: 0,
      total: 0,
      error: '元の21本と審査済みの版を確認してください。予約を停止しています。',
    };
  }
}
