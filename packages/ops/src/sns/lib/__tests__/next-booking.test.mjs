// 隔離したローカルリポジトリで、予約と台帳の更新順まで実行する。実在のアカウントや通信は使わない。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { draft } from '../next-plan.mjs';
import { foodUrl } from '../shopping-reels.cjs';
import { buildUtmUrl } from '../../sns-utm.cjs';

test(
  '個別の予約だけを反映。X は対象一件、IG は選んだ一件の予約表と投稿台帳だけを別の作業ツリーから送る',
  { skip: process.platform === 'win32' },
  (t) => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'test-week-'));
    t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
    const repo = path.join(temp, 'repo'),
      remote = path.join(temp, 'remote.git');
    const root = fileURLToPath(new URL('../../../../../../', import.meta.url));
    const write = (file, data) => {
      const f = path.join(repo, file);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(
        f,
        typeof data === 'string' || Buffer.isBuffer(data)
          ? data
          : JSON.stringify(data)
      );
    };
    const sns = 'packages/ops/src/sns/';
    for (const f of [
      'config/datasets.mjs',
      'config/paths.mjs',
      'packages/types/src/site.json',
      'packages/types/mirror/site-config.cjs',
      'packages/ops/src/management/file-lock.cjs',
      'packages/ops/src/metrics/periods.mjs',
      'data/content/content-types.json',
      ...[
        'book-next-week.mjs',
        'lib/next-week.cjs',
        'lib/pilot.cjs',
        'lib/shopping-reels.cjs',
        'sns-posts-store.cjs',
        'sns-utm.cjs',
        'x-weighted-length.cjs',
      ].map((p) => sns + p),
    ])
      write(f, fs.readFileSync(path.join(root, f)));
    const sha = createHash('sha256').update('demo').digest('hex');
    const now = Date.parse('2027-01-03T00:05:00Z');
    const make = (ig, id) => {
      const key = 'sample-' + id + '-consumption-quantity',
        content_key = ig ? key : 'next7-' + key;
      const utm_url = ig
        ? foodUrl
        : buildUtmUrl({
            canonicalUrl: '/ranking/' + key,
            platform: 'x',
            campaign: 'buzz-map-' + content_key,
            variant: 'map',
          });
      const asset = {
        state: 'archived',
        order: 1,
        bytes: 4,
        sha256: sha,
        ...(ig
          ? {
              role: 'video',
              mime: 'video/mp4',
              drive_path: 'SNS素材/instagram/' + id + '/video-1.mp4',
            }
          : {
              role: 'image',
              mime: 'image/png',
              r2: { key: 'sns-assets/x/' + id + '/image-1/sample.png' },
            }),
      };
      return draft(
        {
          ig,
          content_key,
          key,
          utm_url,
          scheduled_at:
            (id === 1403 ? '2027-01-05T' : '2027-01-04T') +
            (ig ? '10:03' : '03:15') +
            ':00.000Z',
          input: sha,
          title: '試験',
          reason: '試験用',
          parent: ig ? 1213 : 1201,
          caption: ig ? '「食費」' + id : utm_url,
          ...(ig ? { opening: 'predict' } : {}),
        },
        id,
        asset,
        '2027-01-04',
        now
      );
    };
    const x = make(false, 1401),
      ig = make(true, 1402),
      second = make(true, 1403);
    write('data/sns/experiments.json', {
      shopping: { profileCheckedAt: new Date(now).toISOString() },
    });
    write('data/sns/metric-snapshots/2027-01-02/account.json', {
      username: 'stats47jp',
      fetched_at: new Date(now).toISOString(),
      permissions: { publish: 'ok', insights: 'ok' },
    });
    write('data/ga4/snapshots/2027-W01/sns-inbound.meta.json', {
      periodEnd: '2027-01-01',
    });
    write('data/sns/posts.json', { posts: [] });
    write('data/sns/post-log.md', '');
    write(
      'packages/ops/src/media/storage.mjs',
      "export const ensureSnsImageLocal=()=> 'asset'"
    );
    write(
      sns + 'sns-drive-assets.mjs',
      "export const driveAbsolutePath=()=> 'asset',resolveDriveRoot=()=>''"
    );
    write('asset', 'demo');
    write(
      sns + 'instagram-post-from-schedule.cjs',
      'exports.checkPilotVideo=()=>true'
    );
    write(
      sns + 'check-x-post-budget.cjs',
      'exports.canSchedule=()=>({ok:true})'
    );
    // 予約の道具はルートの npm script (sns:publish-x) から呼ばれる。偽の道具を同じ script 名で差し込む
    write('package.json', {
      private: true,
      scripts: { 'sns:publish-x': 'node bin/publish-x.cjs' },
    });
    write(
      'bin/publish-x.cjs',
      `const store=require('../packages/ops/src/sns/sns-posts-store.cjs');const p=store.getById(1401);if(p.approval.note!==process.env.STATS47_NEXT_REVIEW||p.approval.state!=='approved'||!process.argv.includes('--from-queue'))process.exit(1);store.updateById(1401,{status:'scheduled'});`
    );
    write(
      'packages/r2-storage/src/scripts/push-exact-r2-assets.ts',
      "if(!process.argv.includes('--key'))process.exit(1)"
    );
    write('bin/gh', '#!/bin/sh\necho "[]"\n');
    fs.chmodSync(path.join(repo, 'bin/gh'), 0o755);
    write('time.cjs', 'Date.now=()=>' + now);
    const env = {
      PATH: path.join(repo, 'bin') + ':' + process.env.PATH,
      HOME: temp,
      GIT_CONFIG_NOSYSTEM: '1',
      GIT_ALLOW_PROTOCOL: 'file',
      GIT_AUTHOR_NAME: 'test',
      GIT_COMMITTER_NAME: 'test',
      GIT_AUTHOR_EMAIL: 'test@example.test',
      GIT_COMMITTER_EMAIL: 'test@example.test',
    };
    const run = (file, args) =>
      execFileSync(file, args, {
        cwd: repo,
        env,
        encoding: 'utf8',
        stdio: 'pipe',
      }).trim();
    const git = (...args) => run('git', args);
    git('init', '-b', 'develop');
    git('init', '--bare', remote);
    git('remote', 'add', 'origin', remote);
    git('add', '--', 'packages', 'data', 'config');
    git('commit', '-m', 'base');
    git('push', 'origin', 'develop');
    write('data/sns/posts.json', { posts: [x, ig, second] });
    git('commit', '-m', 'local drafts', '--', 'data/sns/posts.json');
    fs.symlinkSync(
      path.join(root, 'node_modules'),
      path.join(repo, 'node_modules'),
      'dir'
    );
    const book = (p) =>
      run(process.execPath, [
        '--require',
        './time.cjs',
        sns + 'book-next-week.mjs',
        String(p.id),
        p.next_week.review,
        'book',
      ]);
    book(x);
    book(ig);
    for (const p of [x, ig]) assert.throws(() => book(p));
    const local = JSON.parse(git('show', 'HEAD:data/sns/posts.json')).posts;
    assert.deepEqual(
      local.map((p) => p.status),
      ['scheduled', 'scheduled', 'draft']
    );
    assert.deepEqual(
      JSON.parse(git('show', 'origin/develop:data/sns/posts.json')).posts.map(
        (p) => p.id
      ),
      [ig.id]
    );
    const slot = JSON.parse(
      git('show', 'origin/develop:data/sns/instagram-w01-schedule.json')
    );
    git('merge-base', '--is-ancestor', 'origin/develop', 'HEAD');
    assert.deepEqual(
      JSON.parse(git('show', 'HEAD:data/sns/instagram-w01-schedule.json')),
      slot
    );
    assert.equal(slot.length, 1);
    assert.equal(slot[0].post_id, ig.id);
    // 続けて承認した２本目も、前の予約・ローカルだけのXを失わない。
    book(second);
    git('merge-base', '--is-ancestor', 'origin/develop', 'HEAD');
    for (const ref of ['HEAD', 'origin/develop']) {
      const rows = JSON.parse(
        git('show', ref + ':data/sns/instagram-w01-schedule.json')
      );
      assert.deepEqual(
        rows.map((e) => e.post_id),
        [ig.id, second.id]
      );
      const posts = JSON.parse(git('show', ref + ':data/sns/posts.json')).posts;
      assert.deepEqual(
        posts.map((p) => p.id),
        ref === 'HEAD' ? [x.id, ig.id, second.id] : [ig.id, second.id]
      );
      assert.ok(posts.every((p) => p.status === 'scheduled'));
    }
  }
);
