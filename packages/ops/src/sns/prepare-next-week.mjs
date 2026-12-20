// 毎朝の計測後に一度だけ制作する。予約用のコードは呼ばない。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { datasetPath } from '../../../../config/datasets.mjs';
import { jstDateOf, addDays } from '../metrics/periods.mjs';
import store from './sns-posts-store.cjs';
import { withFileLock } from '../management/file-lock.cjs';
import { archiveFile } from './sns-drive-assets.mjs';
import { assessWeek, evidence, choose, draft } from './lib/next-plan.mjs';

const json = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', timeout: 90000 }).trim();
const files = [datasetPath('sns.posts'), datasetPath('sns.post-log')];
function check(head) {
  if (
    git('branch', '--show-current') !== 'develop' ||
    git('rev-parse', 'HEAD') !== head ||
    git('diff', '--cached', '--name-only') ||
    git('status', '--porcelain', '--', ...files, datasetPath('sns.experiments'))
  )
    throw Error('並行作業中。次の定例で再確認');
}
async function main() {
  const now = Date.now(),
    today = jstDateOf(now),
    start = addDays(today, 1);
  const posts = store.loadAll();
  if (posts.some((p) => p.next_week))
    return console.log('次週案は登録済み。再制作・上書きなし');
  const ledger = json(datasetPath('sns.experiments'));
  const state = assessWeek(evidence(ledger, posts, now), now);
  console.log(
    '国内初週の確認',
    state.count,
    '/21　反応の記録あり',
    state.valid.length
  );
  if (!state.ready) {
    if (today >= '2027-01-06' && today <= '2027-01-13')
      throw Error('初週に未確認の記録があります。/channel#impact で確認');
    return;
  }
  if (process.argv.length !== 3 || process.argv[2] !== '--daily') return;
  const head = git('rev-parse', 'HEAD');
  check(head);
  const { prepare, renderWeek } =
    await import('../../../../apps/remotion/scripts/pipeline/next-week.ts');
  const pool = [...ledger.nextTopics],
    prepared = [];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (pool.length) {
        const t = pool.shift();
        try {
          const item = await prepare(t);
          if (item) prepared.push(item);
        } catch (error) {
          console.warn('除外', t.pageId, error.message);
        }
      }
    })
  );
  const items = choose(state.valid, prepared, posts, start);
  if (!items.some((q) => q.ig) || !items.some((q) => !q.ig))
    throw Error('両媒体の審査対象が揃いません');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'sns-next-'));
  try {
    await renderWeek(items, out);
    check(head);
    const first = Math.max(
      json(files[0])._meta.nextId,
      1 + Math.max(...posts.map((p) => p.id))
    );
    const drafts = [];
    for (const item of items) {
      const id = first + drafts.length;
      const sourceFile = path.join(out, item.key + (item.ig ? '.mp4' : '.png'));
      const asset = await archiveFile({
        id,
        platform: item.ig ? 'instagram' : 'x',
        role: item.ig ? 'video' : 'image',
        order: 1,
        sourceFile,
        source: 'next7-' + item.input,
      });
      drafts.push(draft(item, id, asset, start, now));
    }
    withFileLock(store.STORE_PATH, () => {
      check(head);
      if (jstDateOf() !== today) throw Error('制作中に日付が変わりました');
      store.insertWeek(drafts);
      git(
        'commit',
        '--only',
        '-m',
        'data(sns): 初週の実績から次の７日分を制作・審査（未承認）',
        '--',
        ...files
      );
    });
    console.log('承認待ち', drafts.length, '/channel#next-week');
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
}
await main();
