import { afterEach, expect, it, vi } from 'vitest';
import { cleanupFixtureRoot, makeFixtureRoot } from '../helpers/fixture-root';
import { renderToStaticMarkup } from 'react-dom/server';

let root: string;
afterEach(() => {
  vi.unstubAllEnvs();
  if (root) cleanupFixtureRoot(root);
});
async function setup(filters?: string[], count = 1, trial = {}) {
  const base = 'data/adsense/snapshots/2026-W50/';
  const job = {
    status: 'complete',
    periodKind: 'finalized7d',
    isFinalized: true,
    source: 'adsense-management-api-v2',
    currencyCode: 'JPY',
    periodStart: '2026-12-06',
    periodEnd: '2026-12-12',
    windowDays: 7,
    rowCount: count,
  };
  const csv =
    'PLATFORM_TYPE_CODE,PAGE_VIEWS,ESTIMATED_EARNINGS,IMPRESSIONS,AD_REQUESTS_COVERAGE\nDesktop,1000,50,2000,0.6';
  const ledger = {
    observations: [
      { date: '2026-12-19', site: 'example.test', formats: {}, blocking: {} },
    ],
    trial: {
      status: 'planned',
      plannedStart: '2026-12-21',
      name: '新しい広告のテスト',
      baselineWeek: '2026-W50',
      ...trial,
    },
    desktopJapan: [
      {
        week: '2026-W50',
        start: '2026-12-06',
        end: '2026-12-12',
        pv: 500,
        imp: 1800,
        rpm: 96,
        yen: 48,
      },
    ],
    tests: [
      {
        id: '12345678',
        status: 'inconclusive',
        name: '途中終了',
        note: '勝敗なし',
      },
    ],
  };
  root = makeFixtureRoot({
    stateFiles: {
      [base + 'manifest.json']: JSON.stringify({
        jobs: {
          devices: job,
          'placements-platforms': job,
          'formats-platforms': job,
          'devices-jp': { ...job, filters },
        },
      }),
      [base + 'devices.csv']: csv,
      [base + 'placements-platforms.csv']:
        'PLATFORM_TYPE_CODE,AD_PLACEMENT_CODE,IMPRESSIONS,AD_REQUESTS_COVERAGE,ESTIMATED_EARNINGS\nDesktop,AUTO_ADS,105,0.44,22',
      [base + 'formats-platforms.csv']:
        'PLATFORM_TYPE_CODE,AD_FORMAT_CODE,ESTIMATED_EARNINGS\nDesktop,INTERSTITIAL,11',
      [base + 'devices-jp.csv']: csv,
      'data/adsense/experiments.json': JSON.stringify(ledger),
    },
  });
  vi.stubEnv('STATS47_PROJECT_ROOT', root);
  vi.resetModules();
  return import('@/lib/server/adsense');
}
it('全地域の記録を国内の数値に流用せず、欠測をゼロにしない', async () => {
  const { readAdWeek, deviceMetrics } = await setup();
  expect(readAdWeek('2026-W50')).toMatchObject({
    pc: { rpm: 50, density: 2, impRpm: 25 },
    jp: null,
    manual: null,
    auto: 22,
    autoPerPage: 0.105,
    autoCoverage: 0.44,
    vignette: 11,
    pcVignette: 11,
    pages: null,
  });
  expect(
    deviceMetrics(
      [
        {
          PLATFORM_TYPE_CODE: 'Desktop',
          PAGE_VIEWS: 5,
          IMPRESSIONS: 0,
          ESTIMATED_EARNINGS: 0,
        },
      ],
      'Desktop'
    )
  ).toMatchObject({ rpm: 0, impRpm: null });
  expect(readAdWeek('2026-W49')).toBeNull();
});
it('国指定と期間を満たす記録だけを国内PCに表示する', async () => {
  const { readAdWeek } = await setup(['COUNTRY_CODE==JP']);
  expect(readAdWeek('2026-W50')?.jp?.coverage).toBe(0.6);
  const { AdReview } = await import('@/app/strategy/revenue/ad-review');
  const html = renderToStaticMarkup(AdReview({ latest: '2026-W50' }));
  expect(html).toContain('新しい広告のテスト');
  expect(html).toContain('60%');
  expect(html).toContain('勝敗なし');
  expect(html).not.toContain('96※');
  expect(html).not.toContain('undefined');
});
it('CSV件数と取得記録が食い違うときは判断に使わない', async () => {
  const { readAdWeek } = await setup(['COUNTRY_CODE==JP'], 2);
  expect(readAdWeek('2026-W50')).toMatchObject({ pc: null, jp: null });
});

it('API未取得時は管理画面で確認した同期間の値を区別する', async () => {
  const { adReview } = await setup();
  expect(adReview('2026-W50')).toMatchObject({
    weeks: [{ manual: null }, { manual: { rpm: 96 } }],
  });
});
it('終了IDの再利用や自動適用を有効にした実施中の記録を拒否する', async () => {
  for (const trial of [
    { id: '12345678', autoApply: false },
    { id: '33333333', autoApply: true },
  ]) {
    const { adReview } = await setup(undefined, 1, {
      ...trial,
      status: 'running',
      start: '2026-12-21',
    });
    expect(adReview('2026-W50')).toHaveProperty('error');
    cleanupFixtureRoot(root);
    root = '';
  }
});
