import fs from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanupFixtureRoot, makeFixtureRoot } from '../helpers/fixture-root';

const inputHash = 'a'.repeat(64);
const name = 'trial-map-aaaaaaaaaaaa.png';
const identity = { ideaId: 'test', question: 'どの街？', inputHash };
let root: string;
async function load(hash = inputHash) {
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
            metricKeys: ['road'],
            variants: [
              { format: 'still', postIds: [1] },
              { format: 'video', postIds: [] },
            ],
          },
        ],
      }),
      '.local/video-review/trials.json': JSON.stringify({
        items: [{ ...identity, inputHash: hash, file: name, seconds: 2 }],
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
