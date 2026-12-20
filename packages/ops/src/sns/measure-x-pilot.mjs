// 外部は読み取りのみ。--apply で保存、朝の定例 --daily のみ対象ファイルをローカルコミット。
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { GA4_PROPERTY_ID } from '../../../types/mirror/site-config.cjs';
import { createGa4DataClient } from '../google/google-client.cjs';
import { withFileLock, writeFileAtomic } from '../management/file-lock.cjs';
import { jstDateOf } from '../metrics/periods.mjs';
import { loadAll, updateMany } from './sns-posts-store.cjs';
import { activeDay, approved, evaluate } from './lib/x-pilot.mjs';
import { history } from './lib/x-pilot-history.mjs';
import { collect } from './lib/x-pilot-collect.mjs';
import {
  withXPage,
  readTimeline,
  readDetail,
} from '../../../../.claude/scripts/sns/verify-x-posted.cjs';

process.chdir(fileURLToPath(new URL('../../../../', import.meta.url)));
// ストアはロード時に作業ディレクトリを固定する。定例を他のディレクトリから呼んでも同じ台帳を使う。
if (process.env.SNS_METRICS_REPO_ROOT && process.env.SNS_METRICS_REPO_ROOT !== process.cwd())
  throw Error('別の計測先を指定できません');
const { readByRange, upsertMetric } = await import('./sns-metrics-store.cjs');
const {
  values: { apply, daily },
} = parseArgs({ options: { apply: { type: 'boolean' }, daily: { type: 'boolean' } } });
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const dir = datasetDir('sns.metric-snapshots');
const today = jstDateOf();
const ledger = datasetPath('sns.posts');

async function run() {
  const posts = loadAll();
  const metrics = readByRange('2026-12-20', today);
  const { records } = history(dir);
  const rows = approved(posts).map((p) => evaluate(p, metrics, records, Date.now()));
  const due = rows.filter((r) => r.verify || r.measure || r.windows.some((w) => w.collect));
  console.log(
    'X地図',
    rows.length,
    '公開確認済み',
    rows.filter((r) => r.posted).length,
    '反応取得済み',
    rows.filter((r) => r.social).length,
    '今回の対象',
    due.map((r) => r.p.id)
  );
  if ((!apply && !daily) || !activeDay(today)) return;
  if (!due.length) {
    if (rows.some((r) => r.status === '反応欠測' && Date.now() - r.check < 2 * 86400000))
      throw Error('Xの7日後の観測期間を過ぎました。欠測の投稿を管理画面で確認');
    return;
  }
  const head = git('rev-parse', 'HEAD');
  if (daily && git('branch', '--show-current') !== 'develop')
    throw Error('develop 以外では日次記録を停止');
  const before = JSON.stringify(approved(posts));
  const result = await collect({
    posts,
    metrics,
    records,
    clock: Date.now,
    withPage: withXPage,
    timeline: readTimeline,
    detail: readDetail,
    report: async (requestBody) =>
      (
        await createGa4DataClient().properties.runReport({
          property: 'properties/' + GA4_PROPERTY_ID,
          requestBody,
        })
      ).data,
  });
  const { patches, samples, inbound, errors } = result;
  withFileLock(ledger, () => {
    const saved = history(dir);
    if (
      before !== JSON.stringify(approved(loadAll())) ||
      JSON.stringify(records) !== JSON.stringify(saved.records) ||
      JSON.stringify(metrics) !== JSON.stringify(readByRange('2026-12-20', today))
    )
      throw Error('取得中に台帳が変更されました。再実行してください');
    mkdirSync(join(dir, today), { recursive: true });
    const file = join(dir, today, 'x-pilot.json');
    const files = [
      file,
      ...(patches.length ? [ledger, datasetPath('sns.post-log')] : []),
      ...new Set(samples.map((m) => join(dir, m.fetched_at.slice(0, 10), 'metrics.csv'))),
    ];
    if (
      daily &&
      (git('rev-parse', 'HEAD') !== head ||
        git('branch', '--show-current') !== 'develop' ||
        git('diff', '--cached', '--name-only') ||
        git('status', '--porcelain', '--', ...files))
    )
      throw Error('並行作業中のため自動記録を停止');
    if (patches.length) updateMany(patches);
    for (const metric of samples) upsertMetric(metric);
    const at = new Date().toISOString();
    const prior = saved.last && jstDateOf(saved.last.at) === today ? saved.last.records : [];
    writeFileAtomic(
      file,
      JSON.stringify({ at, errors, records: [...inbound, ...prior] }, null, 2) + '\n'
    );
    if (daily) {
      git('add', '--', ...files);
      git('commit', '--only', '-m', 'data(sns): X地図の公開と計測を記録 ' + today, '--', ...files);
    }
  });
  console.log(
    '公開',
    patches.length,
    '反応',
    samples.length,
    '国内GA4',
    inbound.length,
    '該当行なし',
    inbound.filter((i) => !i.traffic).length
  );
  if (errors.length) {
    console.error(errors.join(' / '));
    process.exitCode = 1;
  }
}
await run();
