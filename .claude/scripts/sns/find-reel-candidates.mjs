// 順位が入れ替わるリールの次の題材を、R2 の観測値から探して上位を表示する (読み取りだけ。何も保存しない)。
//   node .claude/scripts/sns/find-reel-candidates.mjs [--keys a,b] [--top 10]
// 既定の対象は検索の表示があるランキング (indexable-ranking-keys.ts)。Instagram に出した指標と実験台帳の指標は除く。
// 出るのは機械で数えられる材料だけ。採用は審査 (01_SNSコンテンツ設計.md §3) を通してから。
import fs from 'node:fs';
import { datasetPath } from '../../../config/datasets.mjs';
import { leadChangeStats, leadChangeScore } from '../../../packages/ops/src/sns/lib/lead-changes.cjs';
import store from '../../../packages/ops/src/sns/sns-posts-store.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../packages/r2-storage/mirror/r2-keys.mjs';

const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };
const top = Number(arg('--top') ?? 10);
const used = new Set([
  ...store.loadAll().filter((p) => p.platform === 'instagram' && !p.deleted_at).map((p) => p.content_key),
  ...JSON.parse(fs.readFileSync(datasetPath('sns.experiments'), 'utf8')).trials.flatMap((t) => t.metricKeys),
]);
const keys = (arg('--keys')?.split(',') ?? [...fs.readFileSync('apps/web/src/config/indexable-ranking-keys.ts', 'utf8').matchAll(/^\s*"([a-z0-9-]+)",?$/gm)].map((m) => m[1]))
  .filter((k) => !used.has(k));
const found = [];
let failed = 0;
const queue = [...keys];
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let key; (key = queue.shift()); ) {
    try {
      const res = await fetch(`${R2_PUBLIC_ORIGIN}/${statsR2Key(key, 'prefecture')}`);
      if (!res.ok) throw Error(String(res.status));
      const { rows } = await res.json();
      const stats = leadChangeStats(rows ?? []);
      const score = leadChangeScore(stats);
      if (score) found.push({ key, unit: rows[0]?.unit ?? '', score, ...stats });
    } catch { failed++; }
  }
}));
found.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
console.log(`対象 ${keys.length} 指標 (出した指標 ${used.size} 件を除く) / 首位の交代あり ${found.length} / 取得できず ${failed}`);
console.log('| 点 | 指標 | 期間 | 首位の交代 | 最も近づいた年 | 上位で最も動いた県 | 最新の首位 | 注意 |\n|---|---|---|---|---|---|---|---|');
for (const c of found.slice(0, top))
  console.log(`| ${c.score} | ${c.key} | ${c.from}〜${c.to} (${c.years} 年) | ${c.changes} 回 | ${c.closest.year} ${c.closest.first}と${c.closest.second} 差 ${Number(c.closest.gap.toPrecision(6))}${c.unit} (${(100 * c.closest.ratio).toFixed(1)}%) | ${c.swing.name} ${c.swing.worst} 位→${c.swing.now} 位 | ${c.leader} | ${c.flags.join('・') || '—'} |`);
