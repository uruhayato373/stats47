// ローカル管理画面の個別承認のみ。予約先での成否が曖昧な場合は再送しない。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { R2_PUBLIC_BASE_URL } from '../../../types/mirror/site-config.cjs';
import { isoWeekOf } from '../metrics/periods.mjs';
import { withFileLock } from '../management/file-lock.cjs';
import { ensureSnsImageLocal } from '../media/storage.mjs';
import { driveAbsolutePath, resolveDriveRoot } from './sns-drive-assets.mjs';
import store from './sns-posts-store.cjs';
import { checkPilotVideo } from './instagram-post-from-schedule.cjs';
import { reelGate, reelBookings, verifyBytes } from './lib/pilot.cjs';
import { authorize, reelSlot, checked } from './lib/next-week.cjs';
import { canSchedule } from './check-x-post-budget.cjs';

const root = process.cwd(),
  [raw, revision, action] = process.argv.slice(2);
const id = Number(raw);
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const run = (cwd, command, args, env = process.env) =>
  execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    env,
    stdio: 'pipe',
    maxBuffer: 16 * 1024 * 1024,
    timeout: 240000,
  }).trim();
const git = (...args) => run(root, 'git', args);
const postFile = datasetPath('sns.posts'),
  files = [postFile, datasetPath('sns.post-log')];
const checkLocal = () => {
  if (
    git('branch', '--show-current') !== 'develop' ||
    git('diff', '--cached', '--name-only') ||
    git('status', '--porcelain', '--', ...files, datasetPath('sns.experiments'))
  )
    throw Error('作業中');
};
const commit = (label) =>
  git(
    'commit',
    '--only',
    '-m',
    'data(sns): ' + label + ' #' + id,
    '--',
    ...files
  );
const latest = (dir, file) => {
  const target = fs
    .readdirSync(dir)
    .sort()
    .reverse()
    .map((d) => path.join(dir, d, file))
    .find((p) => fs.existsSync(p));
  return target ? json(target) : null;
};
const claim = (p) =>
  withFileLock(store.STORE_PATH, () => {
    checkLocal();
    authorize(store.loadAll(), id, revision, Date.now());
    store.updateById(id, { approval: p.approval });
    commit('管理画面で個別承認・予約結果の照合待ち');
  });
function noPullRequest() {
  if (
    JSON.parse(
      run(root, 'gh', [
        'pr',
        'list',
        '--state',
        'open',
        '--base',
        'main',
        '--json',
        'number',
      ])
    ).length
  )
    throw Error('公開PRあり');
}
async function scheduleReel(p) {
  const slot = reelSlot(
    p,
    json(datasetPath('sns.experiments')).shopping?.profileCheckedAt
  );
  const account = latest(datasetDir('sns.metric-snapshots'), 'account.json');
  const inboundEnd = latest(
    datasetDir('ga4.snapshots'),
    'sns-inbound.meta.json'
  )?.periodEnd;
  const gate = reelGate({
    slots: [slot],
    account,
    inboundEnd,
    now: Date.now(),
  });
  if (account?.username !== 'stats47jp' || !gate.ok)
    throw Error('権限または流入');
  const video = fs.readFileSync(
    driveAbsolutePath(await resolveDriveRoot(), slot.asset.drive_path)
  );
  verifyBytes(slot.asset, video);
  const url = R2_PUBLIC_BASE_URL + '/' + slot.videoPath;
  const dir = datasetDir('sns.instagram-schedules');
  const schedules = (base) =>
    fs
      .readdirSync(path.join(base, dir))
      .filter((f) => /^instagram-w\d+-schedule\.json$/.test(f))
      .flatMap((f) => json(path.join(base, dir, f)));
  const file = path.join(
    dir,
    'instagram-w' + isoWeekOf(slot.entry.date).slice(-2) + '-schedule.json'
  );
  noPullRequest();
  git('fetch', '--no-tags', 'origin', 'develop');
  const remote = git('rev-parse', 'origin/develop');
  // 予約表はGitHub版から引き継ぐ。手元に未反映の予約や別編集があれば送らない。
  git('merge-base', '--is-ancestor', remote, 'HEAD');
  if (
    git('diff', '--name-only', remote, '--', file) ||
    git('status', '--porcelain', '--', file)
  )
    throw Error('予約表に差分');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stats47-book-'));
  const wt = path.join(tmp, 'repo');
  try {
    // 公開PRや別のローカルコミットを巻き込まない。送信スクリプト・承認規約に差があれば停止。
    if (
      git(
        'diff',
        '--name-only',
        remote,
        'HEAD',
        '--',
        'packages/ops/src/sns/lib/next-week.cjs',
        'packages/ops/src/sns/instagram-post-from-schedule.cjs',
        'packages/ops/src/sns/sns-posts-store.cjs'
      )
    )
      throw Error('配信コードが不一致');
    git('worktree', 'add', '--detach', wt, remote);
    // 既存のコミット前・push前検査も本体と同じ依存で実行する。
    fs.symlinkSync(
      path.join(root, 'node_modules'),
      path.join(wt, 'node_modules'),
      'dir'
    );
    const remoteStore = createRequire(import.meta.url)(
      path.join(wt, 'packages/ops/src/sns/sns-posts-store.cjs')
    );
    const prev = remoteStore.getById(id);
    if (
      prev &&
      (prev.next_week?.review !== revision ||
        prev.approval?.state !== 'pending' ||
        prev.status !== 'draft' ||
        !checked(prev))
    )
      throw Error('別の投稿ID');
    if (!prev && remoteStore.loadAll().some((q) => q.id === id))
      throw Error('ID重複');
    if (
      json(path.join(wt, datasetPath('sns.experiments'))).shopping
        ?.profileCheckedAt !== slot.profileCheckedAt
    )
      throw Error('リンク記録が不一致');
    const existing = [...schedules(wt), ...schedules(root)];
    const [entry] = reelBookings({
      slots: [slot],
      gate,
      existing,
      now: Date.now(),
    });
    if (
      remoteStore
        .loadAll()
        .some(
          (q) =>
            q.id !== id &&
            q.platform === 'instagram' &&
            q.content_key === p.content_key &&
            !q.deleted_at &&
            q.status !== 'deleted'
        )
    )
      throw Error('題材重複');
    const videoFile = path.resolve('.local/r2', slot.videoPath);
    fs.mkdirSync(path.dirname(videoFile), { recursive: true });
    fs.writeFileSync(videoFile, video);
    run(root, process.execPath, [
      '--import',
      'tsx',
      'packages/r2-storage/src/scripts/push-exact-r2-assets.ts',
      '--key',
      slot.videoPath,
    ]);
    await checkPilotVideo(slot, url);
    const dest = path.join(wt, file);
    fs.writeFileSync(
      dest,
      JSON.stringify(
        [...(fs.existsSync(dest) ? json(dest) : []), entry],
        null,
        2
      ) + '\n'
    );
    if (prev)
      remoteStore.updateById(id, { approval: p.approval, status: 'scheduled' });
    else remoteStore.insert({ ...p, status: 'scheduled' });
    const cmd = (...args) => run(wt, 'git', args);
    cmd('add', '--', postFile, file);
    cmd(
      'commit',
      '--only',
      '-m',
      'data(sns): 承認済みリールを１本予約 #' + id,
      '--',
      postFile,
      file
    );
    const paths = cmd('diff', '--name-only', remote, 'HEAD').split('\n');
    if (
      paths.length !== 2 ||
      !paths.includes(postFile) ||
      !paths.includes(file)
    )
      throw Error('予約の差分を確認');
    const booking = cmd('rev-parse', 'HEAD');
    const booked = remoteStore.getById(id);
    checked(booked);
    if (booked.status !== 'scheduled' || booked.approval.note !== revision)
      throw Error('予約内容が不一致');
    noPullRequest();
    claim(p);
    // 未承認の別案を送らず、手元には同じ予約表と選択行を戻す。
    // 一時ツリーの中で統合を先に検査。解決する差分はこの投稿の状態だけ。
    const local = git('rev-parse', 'HEAD');
    cmd('restore', '--', files[1]);
    cmd('switch', '--detach', local);
    try {
      cmd('merge', '--no-ff', '--no-commit', booking);
    } catch (error) {
      if (cmd('diff', '--name-only', '--diff-filter=U') !== postFile)
        throw error;
    }
    cmd('restore', '--source=HEAD', '--staged', '--worktree', '--', postFile);
    const current = remoteStore.getById(id);
    checked(current);
    if (current.status !== 'draft' || current.approval.note !== revision)
      throw Error('承認変更');
    remoteStore.updateById(id, {
      status: 'scheduled',
      updated_at: booked.updated_at,
    });
    cmd('add', '--', ...files);
    cmd(
      'commit',
      '-m',
      'merge(sns): Instagramの配信予約表と承認行を照合 #' + id
    );
    const merged = cmd('rev-parse', 'HEAD');
    if (
      cmd('diff', '--name-only', local, merged)
        .split('\n')
        .some((path) => ![...files, file].includes(path)) ||
      cmd('diff', '--name-only', booking, merged, '--', file)
    )
      throw Error('予約表の統合差分を確認');
    cmd('switch', '--detach', booking);
    noPullRequest();
    withFileLock(store.STORE_PATH, () => {
      checkLocal();
      if (
        git('rev-parse', 'HEAD') !== local ||
        git('status', '--porcelain', '--', file)
      )
        throw Error('並行作業中');
      cmd('push', 'origin', 'HEAD:refs/heads/develop');
      if (
        cmd('ls-remote', 'origin', 'refs/heads/develop').split(/\s/)[0] !==
        booking
      )
        throw Error('予約表の反映を確認');
      checkLocal();
      if (git('rev-parse', 'HEAD') !== local) throw Error('並行作業中');
      git('merge', '--ff-only', merged);
    });
  } finally {
    if (fs.existsSync(path.join(wt, '.git'))) {
      // ストアが生成する投稿ログのみ、公開台帳に差分を含めない。
      git('worktree', 'remove', '--force', wt);
    }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
async function book() {
  if (
    !Number.isSafeInteger(id) ||
    !/^[a-f0-9]{64}$/.test(revision) ||
    !['book', 'reject'].includes(action)
  )
    throw Error('入力');
  checkLocal();
  const p = authorize(store.loadAll(), id, revision, Date.now());
  if (action === 'reject') {
    p.approval.state = 'rejected';
    withFileLock(store.STORE_PATH, () => {
      checkLocal();
      authorize(store.loadAll(), id, revision, Date.now());
      store.updateById(id, { approval: p.approval });
      commit('次週案を見送り');
    });
    return;
  }
  if (p.platform === 'instagram') return scheduleReel(p);
  if (!canSchedule(checked(p)).ok) throw Error('本数上限');
  const file = await ensureSnsImageLocal(p, root);
  verifyBytes(p.assets[0], fs.readFileSync(file));
  claim(p);
  // 予約は X の予約スキルの道具で行う。道具の置き場はルートの npm script が持つ (パッケージから .claude を名指ししない)
  run(
    root,
    'npm',
    [
      'run',
      '--silent',
      'sns:publish-x',
      '--',
      '--from-queue',
      '--limit',
      '1',
      '--expect-account',
      'stats47jp373',
    ],
    { ...process.env, STATS47_NEXT_REVIEW: revision }
  );
  const result = store.getById(id);
  checked(result);
  if (result.status !== 'scheduled' || result.next_week.review !== revision)
    throw Error('Xの予約結果を確認');
  commit('Xの予約操作完了');
}
const lock = git('rev-parse', '--git-path', 'sns-next-week.lock');
try {
  const fd = fs.openSync(lock, 'wx');
  try {
    await book();
  } finally {
    fs.closeSync(fd);
    fs.unlinkSync(lock);
  }
} catch {
  const claimed = store.getById(id)?.approval?.state === 'approved';
  console.error(
    claimed
      ? '受付後の結果を確認してください。二重送信を防ぐため自動再試行しません。'
      : '未予約。日時・個別承認・並行作業・公開PR・素材・権限の状態を確認してください。'
  );
  process.exitCode = 1;
}
