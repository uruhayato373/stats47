// Xの公開確認後のみ。予約・投稿や外部APIへのアクセスは行わない。
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { datasetPath } from '../../../config/datasets.mjs';
import { isDecemberMap, pilotSlots, xDay7Metric } from '../../../packages/ops/src/sns/lib/pilot.cjs';
import { loadAll } from '../../../packages/ops/src/sns/sns-posts-store.cjs';
import { readByDate, upsertMetric } from '../../../packages/ops/src/sns/sns-metrics-store.cjs';

const { values } = parseArgs({
  options: {
    id: { type: 'string' },
    url: { type: 'string' },
    at: { type: 'string' },
    impressions: { type: 'string' },
    shares: { type: 'string' },
    apply: { type: 'boolean' },
  },
});
const trials = JSON.parse(readFileSync(datasetPath('sns.experiments'))).trials;
const posts = loadAll();
const slots = pilotSlots(trials, posts);
for (const post of posts) {
  if (isDecemberMap(post) && post.approval?.state === 'approved') slots.push({ post });
}
const row = xDay7Metric(slots, values, Date.now());
const existing = readByDate(row.fetched_at.slice(0, 10)).find(
  (r) => Number(r.sns_post_id) === row.sns_post_id && Date.parse(r.fetched_at) === Date.parse(row.fetched_at)
);
if (existing) throw Error('同じ時刻の記録があります。上書きしません');
if (values.apply) upsertMetric(row);
console.log(values.apply ? '記録済み' : '確認のみ（記録には --apply）', row);
