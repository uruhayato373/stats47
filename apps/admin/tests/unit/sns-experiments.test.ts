import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanupFixtureRoot, makeFixtureRoot } from '../helpers/fixture-root';

const inputHash = 'a'.repeat(64);
const name = 'trial-map-aaaaaaaaaaaa-still.png';
const sha256 = createHash('sha256').update('png').digest('hex');
const identity = { ideaId: 'test', question: 'どの街？', inputHash };
let root: string;
async function load(hash = inputHash, review = 'pending') {
  root = makeFixtureRoot({
    posts: [
      {
        id: 1,
        platform: 'instagram',
        status: 'posted',
        posted_at: '2026-11-01T00:00:00Z',
      },
    ],
    stateFiles: {
      'packages/ops/src/sns/sns-metrics-store.cjs': fs.readFileSync(
        path.resolve(
          __dirname,
          '../../../../packages/ops/src/sns/sns-metrics-store.cjs'
        ),
        'utf8'
      ),
      'data/sns/experiments.json': JSON.stringify({
        trials: [
          {
            ...identity,
            series: 'map',
            review,
            metricKeys: ['road'],
            variants: [
              { id: 'still', format: 'still', postIds: [1] },
              { id: 'video', format: 'video', postIds: [] },
            ],
          },
        ],
      }),
      '.local/video-review/trials.json': JSON.stringify({
        items: [
          {
            ...identity,
            inputHash: hash,
            file: name,
            id: 'still',
            sha256,
            seconds: 2,
          },
        ],
      }),
      ['.local/video-review/' + name]: 'png',
      'data/sns/metric-snapshots/2026-11-02/metrics.csv':
        'sns_post_id,platform,domain,content_key,fetched_at,impressions,reach,views,likes,comments,shares,saves,quotes\n1,instagram,ranking,"foo,bar",2026-11-02T00:00:00Z,,,0,,,,,',
    },
  });
  vi.stubEnv('STATS47_PROJECT_ROOT', root);
  vi.stubEnv('SNS_METRICS_REPO_ROOT', root);
  vi.resetModules();
  const { snsExperiments } = await import('@/lib/server/sns-experiments');
  const result = snsExperiments();
  if (!Array.isArray(result)) throw Error(result.error);
  return result[0];
}
afterEach(() => {
  vi.unstubAllEnvs();
  if (root) cleanupFixtureRoot(root);
});
it('入力版・ファイル・投稿IDを照合し、動画未作成でも静止画を確認できる', async () => {
  const t = await load();
  expect(t.destinations[0].url).toMatch(/\/municipalities\/ranking\/road$/);
  expect(t.variants[0].sample?.seconds).toBe(2);
  expect(t.variants[1].sample).toBeNull();
  expect(t.variants[0].results[0]).toMatchObject({
    views: 0,
    saves: null,
    age: 1,
    paired: false,
  });
  const { GET } = await import('@/app/api/video-review/[name]/route');
  const response = (name: string) =>
    GET(new Request('http://localhost/'), {
      params: Promise.resolve({ name }),
    });
  expect((await response(name)).headers.get('content-type')).toBe('image/png');
  expect((await response('trials.json')).status).toBe(404);
  expect((await response('../' + name)).status).toBe(404);
});
it('旧版の実体があっても表示しない', async () => {
  expect(
    (await load(inputHash.slice(0, -1) + 'f')).variants[0].sample
  ).toBeNull();
});

async function patch(
  revision: string,
  changes: Record<string, unknown> = {},
  origin = 'http://localhost'
) {
  const { PATCH } = await import('@/app/api/sns-experiments/route');
  return PATCH(
    new Request('http://localhost/api/sns-experiments', {
      method: 'PATCH',
      headers: { origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        revision,
        id: 'still',
        sha256,
        result: 'keep',
        reason: '確認済み',
        minutes: 4,
        checks: ['accuracy', 'readable', 'useful', 'rights'],
        ...changes,
      }),
    })
  );
}
it('評価だけを保存し、再送・不正な変更・確認不足を拒否する', async () => {
  const { revision } = await load();
  expect((await patch(revision, {}, 'https://example.com')).status).toBe(403);
  for (const arg of [
    { checks: [] },
    { postIds: [2] },
    { minutes: 0 },
    { reason: '  ' },
    { checks: ['accuracy', 'accuracy', 'useful', 'rights'] },
  ]) {
    expect((await patch(revision, arg)).status).toBe(400);
  }
  expect((await patch(revision)).status).toBe(200);
  expect((await patch(revision)).status).toBe(409);
  const row = JSON.parse(
    fs.readFileSync(path.join(root, 'data/sns/experiments.json'), 'utf8')
  ).trials[0];
  expect(row.review).toBe('pending');
  expect(row.variants[0]).toMatchObject({
    minutes: 4,
    postIds: [1],
    assessment: { sha256, result: 'keep' },
  });
});
it('保留企画の採用とファイル差し替え後の保存を拒否する', async () => {
  const { revision } = await load(inputHash, 'hold');
  expect((await patch(revision)).status).toBe(400);
  fs.writeFileSync(path.join(root, '.local/video-review', name), 'new');
  expect((await patch(revision, { result: 'revise' })).status).toBe(409);
});

it('入力とファイルが同じでも見出し変更後の旧見本は評価できない', async () => {
  const trial = await load();
  const { reviewSample } = await import('@/lib/server/sns-experiments');
  expect(
    reviewSample(trial, { ...trial.variants[0], headline: '地域の違いは？' })
  ).toBeNull();
});
