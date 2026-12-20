// 19:03の定期実行が始まらなかった日のみ、同じ排他グループのworkflowを入力指定なしで起動する。
// このMacからGraph APIへ送らない。失敗・中断・受付済みを含め、一度でも開始済みなら再実行しない。
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { jstDateOf } from '../metrics/periods.mjs';
import { eveningCheck } from './lib/ig-pilot.cjs';
import { reelSlots } from './lib/shopping-reels.cjs';

process.chdir(fileURLToPath(new URL('../../../../', import.meta.url)));
const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--dispatch-if-missing'))
  throw Error('日時指定・強制実行はできません');
const run = (cmd, ...args) =>
  execFileSync(cmd, args, {
    encoding: 'utf8',
    timeout: 30000,
    maxBuffer: 32 * 1024 * 1024,
  }).trim();
const git = (...args) => run('git', ...args);
const gh = (...args) => run('gh', ...args);
const wf = 'post-instagram-scheduled.yml';
git('fetch', '--no-tags', 'origin', 'develop');
const rev = git('rev-parse', 'origin/develop');
const read = (file) => git('show', rev + ':' + file);
const slots = reelSlots(
  JSON.parse(read(datasetPath('sns.experiments'))),
  JSON.parse(read(datasetPath('sns.posts'))).posts
);
const day = jstDateOf();
const entries = git(
  'ls-tree',
  '-r',
  '--name-only',
  rev,
  '--',
  datasetDir('sns.instagram-schedules')
)
  .split('\n')
  .filter((f) => /\/instagram-w\d+-schedule\.json$/.test(f))
  .flatMap((f) => JSON.parse(read(f)))
  .filter((e) => e.date === day);
const posted = read(datasetPath('sns.ig-posted-log'))
  .split('\n')
  .filter(Boolean)
  .some((line) => JSON.parse(line).date === day);
const runs = JSON.parse(
  gh(
    'run',
    'list',
    '--workflow',
    wf,
    '--limit',
    '15',
    '--json',
    'createdAt,startedAt,status,conclusion'
  )
);
const state = eveningCheck({
  day,
  now: Date.now(),
  slots,
  entries,
  posted,
  runs,
});
console.log(day, rev.slice(0, 9), state);
if (args.length && state === '未起動') {
  if (
    JSON.parse(
      gh('pr', 'list', '--base', 'main', '--state', 'open', '--json', 'number')
    ).length
  )
    throw Error('公開PR中のため起動せず');
  if (git('ls-remote', 'origin', 'refs/heads/develop').split(/\s/)[0] !== rev)
    throw Error('予約の再確認が必要です');
  console.log(gh('workflow', 'run', wf, '--ref', 'main'));
}
