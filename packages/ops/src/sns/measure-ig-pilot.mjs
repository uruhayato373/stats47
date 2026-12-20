// 日次の本人メディアと同時取得したCSVを参照する。共有作業ツリーのpull・投稿・再送は行わない。
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { GA4_PROPERTY_ID } from '../../../types/mirror/site-config.cjs';
import { createGa4DataClient } from '../google/google-client.cjs';
import { withFileLock, writeFileAtomic } from '../management/file-lock.cjs';
import { jstDateOf } from '../metrics/periods.mjs';
import { loadAll } from './sns-posts-store.cjs';
import { parseMetricsCsv } from './sns-metrics-store.cjs';
import { reelSlots } from './lib/shopping-reels.cjs';
import { setTimeout as delay } from 'node:timers/promises';
import { pilotDay } from './lib/ig-pilot.cjs';
import { inspectReel, retryAction, reviewReels } from './lib/ig-review.mjs';

process.chdir(fileURLToPath(new URL('../../../../', import.meta.url)));
const {
  values: { daily, apply },
} = parseArgs({ options: { daily: { type: 'boolean' }, apply: { type: 'boolean' } } });
const git = (...args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    timeout: 120000,
  }).trim();
const dir = datasetDir('sns.metric-snapshots');
const today = jstDateOf();
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const slots = reelSlots(json(datasetPath('sns.experiments')), loadAll());

function readWeekly(rev) {
  const list = git('ls-tree', '-r', '--name-only', rev, '--', dir).split('\n');
  const observations = [];
  for (const path of list.filter((f) => f.endsWith('/ig-reels.json'))) {
    const { proofs } = JSON.parse(git('show', rev + ':' + path));
    if (!proofs.length) continue;
    const metrics = parseMetricsCsv(
      git('show', rev + ':' + path.replace('ig-reels.json', 'metrics.csv'))
    );
    for (const p of proofs) {
      const matches = metrics.filter(
        (m) =>
          m.platform === 'instagram' &&
          +m.sns_post_id === p.id &&
          m.content_key === p.external_id &&
          m.fetched_at === p.checkedAt
      );
      if (matches.length !== 1) throw Error('Instagramの公開と計測の不一致 #' + p.id);
      observations.push({ ...p, point: matches[0] });
    }
  }
  return observations;
}

async function run() {
  const path = 'ig-review.json';
  const lastDay = readdirSync(dir)
    .sort()
    .reverse()
    .find((day) => existsSync(join(dir, day, path)));
  const prior = lastDay ? json(join(dir, lastDay, path)) : null;
  const active = pilotDay(today);
  const persist = active && (daily || apply);
  const second = slots.find((s) => s.post.id === 1200);
  const food = slots.find((s) => s.pagePath);
  const firstLink = [second, food].find((s) => s?.entry.date === today);
  if (daily && active && firstLink && process.env.STATS47_NOTICE_FILE)
    appendFileSync(
      process.env.STATS47_NOTICE_FILE,
      'Instagramの「' + firstLink.profileLabel + '」をプロフィールの先頭へ（URLは変更しない）\n'
    );
  if (persist) git('fetch', '--no-tags', 'origin', 'develop');
  let rev = git('rev-parse', persist ? 'origin/develop' : 'HEAD');
  let observations = readWeekly(rev);
  const pending = () =>
    slots.map((s) => inspectReel(s, observations, prior?.records ?? [], Date.now()));
  if (daily && active && retryAction(pending(), [], Date.now()) === 'measure') {
    const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', timeout: 30000 });
    const workflow = 'sns-metrics-weekly.yml';
    try {
      const runs = JSON.parse(
        gh(
          'run',
          'list',
          '--workflow',
          workflow,
          '--limit',
          '6',
          '--json',
          'createdAt,event,status'
        )
      );
      const action = retryAction(pending(), runs, Date.now());
      if (action === 'measure') {
        const prs = JSON.parse(
          gh('pr', 'list', '--base', 'main', '--state', 'open', '--json', 'number')
        );
        if (prs.length) throw Error('公開PR中');
        gh('workflow', 'run', workflow, '--ref', 'main', '-f', 'code_ref=main');
      }
      if (action !== 'none')
        for (let i = 0; i < 10; i++) {
          await delay(30000);
          git('fetch', '--no-tags', 'origin', 'develop');
          const next = git('rev-parse', 'origin/develop');
          if (next === rev) continue;
          const fresh = readWeekly(next);
          rev = next;
          observations = fresh;
          if (retryAction(pending(), [], Date.now()) === 'none') break;
        }
    } catch {
      console.warn('Instagramの計測を確認できません。公開PR・GitHubの実行履歴を確認してください');
    }
  }
  const result = await reviewReels({
    slots,
    observations,
    records: prior?.records ?? [],
    clock: Date.now,
    report: async (requestBody) => {
      if (!persist) throw Error('確認のみ');
      return (
        await createGa4DataClient().properties.runReport({
          property: 'properties/' + GA4_PROPERTY_ID,
          requestBody,
        })
      ).data;
    },
  });
  for (const r of result.rows)
    console.log(
      '#' + r.id,
      r.proposedAt,
      r.status,
      r.windows.map((w) => w.days + '日 ' + w.due + ' ' + w.verdict).join(' / ')
    );
  if (!persist) return;
  if (
    prior &&
    prior.observations.some(
      (r) =>
        !observations.some(
          (n) => n.id === r.id && n.external_id === r.external_id && n.posted_at === r.posted_at
        )
    )
  )
    throw Error('Instagramの確認記録に巻き戻りがあります');
  const file = join(dir, today, path);
  const fileList = git('ls-tree', '-r', '--name-only', rev, '--', dir).split('\n');
  const latest = fileList
    .filter((f) => f.endsWith('/account.json'))
    .sort()
    .at(-1);
  const account = latest ? JSON.parse(git('show', rev + ':' + latest)) : null;
  if (account?.username !== 'stats47jp' || !Number.isFinite(Date.parse(account.fetched_at)))
    throw Error('Instagramの本人確認と取得時刻が不正です');
  const evidence = { account, observations, records: result.records, errors: result.errors };
  const changed = Object.keys(evidence).some(
    (k) => JSON.stringify(evidence[k]) !== JSON.stringify(prior?.[k])
  );
  if (changed)
    withFileLock(file, () => {
      if (
        daily &&
        (git('branch', '--show-current') !== 'develop' ||
          git('diff', '--cached', '--name-only') ||
          git('status', '--porcelain', '--', file))
      )
        throw Error('並行作業中のため日次記録を停止');
      mkdirSync(join(dir, today), { recursive: true });
      writeFileAtomic(
        file,
        JSON.stringify({ at: new Date().toISOString(), source: rev, ...evidence }, null, 2) + '\n'
      );
      if (daily) {
        git('add', '--', file);
        git(
          'commit',
          '--only',
          '-m',
          'data(sns): Instagram限定リールの公開と国内流入を記録 ' + today,
          '--',
          file
        );
      }
    });
  if (result.errors.length) {
    console.error(result.errors.join(' / '));
    process.exitCode = 1;
  }
}
await run();
