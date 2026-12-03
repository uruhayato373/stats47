import assert from 'node:assert/strict';
import test from 'node:test';

import {
  classifyRun,
  evaluateAll,
  evaluateWorkflow,
  evaluateSchedule,
  formatReport,
  SCHEDULE_CONTRACTS,
} from '../workflow-health-core.mjs';

const NOW = Date.parse('2026-08-13T00:00:00Z');
const run = (over = {}) => ({
  id: 1,
  event: 'schedule',
  conclusion: 'success',
  createdAt: '2026-08-12T00:00:00Z',
  runStartedAt: '2026-08-12T00:00:00Z',
  updatedAt: '2026-08-12T00:10:00Z',
  ...over,
});

// ── classifyRun ───────────────────────────────────────────────────────────────

test('success / failure / timed_out はそのまま分類する', () => {
  assert.equal(classifyRun(run()), 'success');
  assert.equal(classifyRun(run({ conclusion: 'failure' })), 'failure');
  assert.equal(classifyRun(run({ conclusion: 'timed_out' })), 'failure');
  assert.equal(classifyRun(run({ conclusion: 'startup_failure' })), 'failure');
});

// GitHub は「job timeout で打ち切り」と「後続 push が concurrency で潰した」を
// 同じ cancelled で返す。実行時間でしか区別できない。
test('長時間走った cancelled は失敗 (job timeout)', () => {
  const timedOut = run({
    conclusion: 'cancelled',
    runStartedAt: '2026-08-12T00:00:00Z',
    updatedAt: '2026-08-12T04:00:00Z', // 240 分
  });
  assert.equal(classifyRun(timedOut), 'failure');
});

test('すぐ終わった cancelled は無視する (concurrency の打ち消し)', () => {
  const superseded = run({
    conclusion: 'cancelled',
    runStartedAt: '2026-08-12T00:00:00Z',
    updatedAt: '2026-08-12T00:00:20Z',
  });
  assert.equal(classifyRun(superseded), 'neutral');
});

test('実行中 (conclusion null) と skipped は neutral', () => {
  assert.equal(classifyRun(run({ conclusion: null })), 'neutral');
  assert.equal(classifyRun(run({ conclusion: 'skipped' })), 'neutral');
});

// ── evaluateWorkflow ─────────────────────────────────────────────────────────

test('連続失敗が閾値に達したら unhealthy', () => {
  const r = evaluateWorkflow('rakuten.yml', [
    run({ conclusion: 'failure', createdAt: '2026-08-12T00:00:00Z' }),
    run({ conclusion: 'failure', createdAt: '2026-08-11T00:00:00Z' }),
    run({ conclusion: 'success', updatedAt: '2026-08-04T07:24:00Z' }),
  ], { nowMs: NOW });
  assert.equal(r.unhealthy, true);
  assert.equal(r.failureStreak, 2);
  assert.equal(r.daysSinceSuccess, 8);
});

test('直近が成功なら healthy (過去に失敗があっても)', () => {
  const r = evaluateWorkflow('blog.yml', [
    run({ conclusion: 'success' }),
    run({ conclusion: 'failure' }),
    run({ conclusion: 'failure' }),
  ], { nowMs: NOW });
  assert.equal(r.unhealthy, false);
  assert.equal(r.failureStreak, 0);
});

test('neutral は streak を切らないが数えもしない', () => {
  const r = evaluateWorkflow('x.yml', [
    run({ conclusion: 'cancelled', updatedAt: '2026-08-12T00:00:10Z' }), // 打ち消し
    run({ conclusion: 'failure' }),
    run({ conclusion: 'skipped' }),
    run({ conclusion: 'failure' }),
    run({ conclusion: 'success' }),
  ], { nowMs: NOW });
  assert.equal(r.failureStreak, 2, 'neutral を挟んでも連続失敗として数える');
  assert.equal(r.unhealthy, true);
});

// 初回予定・周期が未定義のworkflowには日次前提を押し付けない。
test('schedule契約の無いworkflowはrun未観測だけでunhealthyにしない', () => {
  const r = evaluateWorkflow('new.yml', [], { nowMs: NOW });
  assert.equal(r.unhealthy, false);
  assert.equal(r.runsInspected, 0);
  assert.equal(r.schedule, null);
});

// 日次契約の判定ロジックを検査する架空の workflow (認証付き計測は 2026-10-20 に週次へ変えたので例に使わない)
const DAILY = 'daily-fixture.yml';
const CONTRACTS = { ...SCHEDULE_CONTRACTS, [DAILY]: { firstExpectedAt: '2026-09-21T09:20:00Z', intervalHours: 24, graceHours: 6 } };
const evaluateDaily = (runs, options = {}) => evaluateWorkflow(DAILY, runs, { ...options, contracts: CONTRACTS });
const scheduledRun = (createdAt, over = {}) => run({ createdAt, updatedAt: createdAt, ...over });

test('初回予定の前・実測3時間25分遅延・6時間猶予内は未発火を許容する', () => {
  for (const at of ['2026-09-21T01:40:25Z', '2026-09-21T12:45:00Z', '2026-09-21T15:19:59.999Z']) {
    const result = evaluateDaily([], { nowMs: Date.parse(at) });
    assert.equal(result.unhealthy, false, at);
    assert.equal(result.schedule.code, null);
    assert.equal(result.schedule.expectedAt, '2026-09-21T09:20:00.000Z');
    assert.equal(result.schedule.deadlineAt, '2026-09-21T15:20:00.000Z');
  }
});

test('初回予定から6時間経過して未発火なら検出する', () => {
  const result = evaluateDaily([], { nowMs: Date.parse('2026-09-21T15:20:00Z') });
  assert.equal(result.unhealthy, true);
  assert.equal(result.failureStreak, 0);
  assert.equal(result.schedule.code, 'scheduled_run_missing');
  assert.equal(result.schedule.lastRunAt, null);
});

test('翌日も予定枠から6時間を待ち、前日の遅延で期限を延ばさない', () => {
  const runs = [scheduledRun('2026-09-21T12:45:00Z')];
  assert.equal(evaluateDaily(runs, {
    nowMs: Date.parse('2026-09-22T15:19:59.999Z'),
  }).unhealthy, false);
  const result = evaluateDaily(runs, { nowMs: Date.parse('2026-09-22T15:20:00Z') });
  assert.equal(result.unhealthy, true);
  assert.equal(result.schedule.code, 'scheduled_run_stale');
  assert.equal(result.schedule.expectedAt, '2026-09-22T09:20:00.000Z');
});

test('古いschedule成功を今日再試行してもcreatedAt基準で停止を検出する', () => {
  const result = evaluateDaily([scheduledRun('2026-09-21T09:20:00Z', {
    runStartedAt: '2026-09-23T15:30:00Z', updatedAt: '2026-09-23T15:40:00Z',
  })], { nowMs: Date.parse('2026-09-23T16:00:00Z') });
  assert.equal(result.unhealthy, true);
  assert.equal(result.schedule.code, 'scheduled_run_stale');
});

test('push/manualの成功は初回未発火・古いschedule・連続失敗を解消しない', () => {
  const manual = ['push', 'workflow_dispatch'].map(event => scheduledRun('2026-09-23T15:30:00Z', { event }));
  const nowMs = Date.parse('2026-09-23T16:00:00Z');
  const missing = evaluateDaily(manual, { nowMs });
  assert.equal(missing.schedule.code, 'scheduled_run_missing');
  assert.equal(missing.runsInspected, 0);
  const stale = evaluateDaily([...manual, scheduledRun('2026-09-21T09:20:00Z')], { nowMs });
  assert.equal(stale.schedule.code, 'scheduled_run_stale');
  const failures = evaluateDaily([...manual,
    scheduledRun('2026-09-23T09:20:00Z', { conclusion: 'failure' }),
    scheduledRun('2026-09-22T09:20:00Z', { conclusion: 'failure' }),
  ], { nowMs });
  assert.equal(failures.failureStreak, 2);
  assert.equal(failures.unhealthy, true);
});

test('新しいscheduleが実行中なら未発火を解消し、成功で既存失敗判定も復旧する', () => {
  const nowMs = Date.parse('2026-09-23T16:00:00Z');
  for (const conclusion of [null, 'success']) {
    const result = evaluateDaily([scheduledRun('2026-09-23T15:30:00Z', { conclusion })], { nowMs });
    assert.equal(result.schedule.code, null);
    assert.equal(result.unhealthy, false);
  }
});

test('欠損・不正・未来のcreatedAtは未発火を隠さない', () => {
  for (const createdAt of [undefined, 'invalid', '2026-09-24T09:20:00Z']) {
    assert.equal(evaluateDaily([scheduledRun(createdAt)], {
      nowMs: Date.parse('2026-09-23T16:00:00Z'),
    }).schedule.code, 'scheduled_run_missing');
  }
});

test('時刻未指定と契約外cronの古い成功では新規の停止判定を行わない', () => {
  assert.equal(evaluateDaily([]).schedule, null);
  assert.equal(evaluateWorkflow('weekly.yml', [run()], {
    nowMs: Date.parse('2026-09-23T16:00:00Z'),
  }).unhealthy, false);
});

test('再利用する予定枠計算も手動runを除外する', () => {
  const result = evaluateSchedule(DAILY, [scheduledRun('2026-09-23T15:30:00Z', {
    event: 'workflow_dispatch',
  })], Date.parse('2026-09-23T16:00:00Z'), CONTRACTS);
  assert.equal(result.code, 'scheduled_run_missing');
});

test('1 回だけの失敗では鳴らない (既定 minStreak=2)', () => {
  const r = evaluateWorkflow('x.yml', [run({ conclusion: 'failure' }), run({ conclusion: 'success' })], {
    nowMs: NOW,
  });
  assert.equal(r.unhealthy, false);
  assert.equal(r.failureStreak, 1);
});

test('minStreak は設定で変えられる', () => {
  const runs = [run({ conclusion: 'failure' }), run({ conclusion: 'success' })];
  assert.equal(evaluateWorkflow('x.yml', runs, { nowMs: NOW, minStreak: 1 }).unhealthy, true);
});

test('一度も成功していない場合は everSucceeded=false', () => {
  const r = evaluateWorkflow('x.yml', [
    run({ conclusion: 'failure' }),
    run({ conclusion: 'failure' }),
  ], { nowMs: NOW });
  assert.equal(r.everSucceeded, false);
  assert.equal(r.lastSuccessAt, null);
  assert.equal(r.daysSinceSuccess, null);
});

// ── evaluateAll / formatReport ───────────────────────────────────────────────

test('unhealthy は streak の多い順に並ぶ', () => {
  const s = evaluateAll(
    [
      { workflow: 'a.yml', runs: [run({ conclusion: 'failure' }), run({ conclusion: 'failure' })] },
      { workflow: 'b.yml', runs: Array.from({ length: 5 }, () => run({ conclusion: 'failure' })) },
      { workflow: 'c.yml', runs: [run()] },
    ],
    { nowMs: NOW },
  );
  assert.equal(s.checked, 3);
  assert.deepEqual(s.unhealthy.map((r) => r.workflow), ['b.yml', 'a.yml']);
});

test('全部 healthy なら報告は「無い」と言い切る', () => {
  const s = evaluateAll([{ workflow: 'a.yml', runs: [run()] }], { nowMs: NOW });
  const out = formatReport(s);
  assert.match(out, /連続失敗している cron は無い/);
});

test('報告に workflow 名・連続回数・run URL が出る', () => {
  const s = evaluateAll(
    [
      {
        workflow: 'rakuten.yml',
        runs: [
          run({ id: 111, conclusion: 'failure' }),
          run({ id: 222, conclusion: 'failure' }),
          run({ conclusion: 'success', updatedAt: '2026-08-04T00:00:00Z' }),
        ],
      },
    ],
    { nowMs: NOW },
  );
  const out = formatReport(s, { repoUrl: 'https://github.com/o/r' });
  assert.match(out, /rakuten\.yml: 2 回連続失敗/);
  assert.match(out, /最終成功から 9 日/);
  assert.match(out, /https:\/\/github\.com\/o\/r\/actions\/runs\/111/);
});

test('未発火もunhealthy集計と報告へ入り、0回連続失敗と誤表示しない', () => {
  const summary = evaluateAll([{ workflow: DAILY, runs: [] }], {
    nowMs: Date.parse('2026-09-22T00:00:00Z'), contracts: CONTRACTS,
  });
  assert.equal(summary.unhealthy.length, 1);
  const out = formatReport(summary);
  assert.match(out, /scheduled_run_missing/);
  assert.match(out, /2026-09-21T09:20:00.000Z/);
  assert.match(out, /猶予 6時間/);
  assert.doesNotMatch(out, /0 回連続失敗/);
});

test('明示schedule契約は実workflowのUTC日次/週次cronと一致する', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const { default: yaml } = await import('js-yaml');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
  for (const [workflow, contract] of Object.entries(SCHEDULE_CONTRACTS)) {
    const source = yaml.load(fs.readFileSync(path.join(root, '.github/workflows', workflow), 'utf8'));
    const first = new Date(contract.firstExpectedAt);
    assert.ok([24, 168].includes(contract.intervalHours), `${workflow}: 日次か週次だけを契約にする`);
    const dayOfWeek = contract.intervalHours === 168 ? String(first.getUTCDay()) : '*';
    assert.deepEqual(
      source.on.schedule,
      [{ cron: `${first.getUTCMinutes()} ${first.getUTCHours()} * * ${dayOfWeek}` }],
      `${workflow}: firstExpectedAt が cron の枠に乗っていない`,
    );
  }
});

// 週次フル検査 (スクショ検査を含む) は、既定の 2 回連続では 2 週間黙る。
test('週次契約の workflow は 1 回の失敗 (長時間の cancelled を含む) で unhealthy になる', () => {
  const nowMs = Date.parse('2026-09-27T00:00:00Z');
  const timedOut = run({
    conclusion: 'cancelled',
    createdAt: '2026-09-26T18:00:00Z',
    runStartedAt: '2026-09-26T18:00:00Z',
    updatedAt: '2026-09-26T18:46:00Z',
  });
  const weekly = evaluateWorkflow('quality-suite-weekly.yml', [timedOut], { nowMs, minStreak: 2 });
  assert.equal(weekly.failureStreak, 1);
  assert.equal(weekly.unhealthy, true);
  // 契約の無い workflow は従来どおり 2 回連続まで鳴らさない
  assert.equal(evaluateWorkflow('x.yml', [timedOut], { nowMs, minStreak: 2 }).unhealthy, false);
});

test('週次契約の workflow が予定枠から猶予を過ぎても起動していなければ unhealthy', () => {
  const lastWeek = run({ createdAt: '2026-10-30T16:01:00Z', updatedAt: '2026-10-30T19:20:00Z' });
  // 次の枠 (11/06 16:00 UTC = 土曜 01:00 JST) + 猶予 6 時間より前は健全
  assert.equal(
    evaluateWorkflow('quality-suite-weekly.yml', [lastWeek], { nowMs: Date.parse('2026-11-06T21:00:00Z') }).unhealthy,
    false,
  );
  const missed = evaluateWorkflow('quality-suite-weekly.yml', [lastWeek], { nowMs: Date.parse('2026-11-08T00:00:00Z') });
  assert.equal(missed.unhealthy, true);
  assert.equal(evaluateSchedule('quality-suite-weekly.yml', [lastWeek], Date.parse('2026-11-08T00:00:00Z')).code, 'scheduled_run_stale');
});

test('API取得はscheduleで絞り込み、eventと時刻を判定層まで維持する', async () => {
  const fs = await import('node:fs');
  const source = fs.readFileSync(new URL('../../ci/workflow-catalog.mjs', import.meta.url), 'utf8');
  // 全イベントの履歴 (画面用) とは別に、schedule だけを取る (push・手動の run が cron の履歴を押し出さない)
  assert.match(source, /"--event", "schedule"/);
  const { toHealthRuns } = await import('../../ci/workflow-catalog.mjs');
  const [mapped] = toHealthRuns([
    { databaseId: 7, event: 'schedule', conclusion: 'cancelled', createdAt: '2026-12-01T00:00:00Z', startedAt: '2026-12-01T00:00:05Z', updatedAt: '2026-12-01T01:00:00Z' },
  ]);
  assert.deepEqual(mapped, {
    id: 7,
    event: 'schedule',
    conclusion: 'cancelled',
    createdAt: '2026-12-01T00:00:00Z',
    runStartedAt: '2026-12-01T00:00:05Z',
    updatedAt: '2026-12-01T01:00:00Z',
  });
});

test('カタログの health は core と同じ規則: 30 分以上走った cancelled は失敗、連続失敗は minStreak で異常', async () => {
  const { healthOf, judgeHealth } = await import('../../ci/workflow-catalog.mjs');
  const gh = (id, conclusion, minutes) => ({
    databaseId: id,
    event: 'schedule',
    conclusion,
    createdAt: '2026-12-01T00:00:00Z',
    startedAt: '2026-12-01T00:00:00Z',
    updatedAt: new Date(Date.parse('2026-12-01T00:00:00Z') + minutes * 60000).toISOString(),
  });
  const nowMs = Date.parse('2026-12-02T00:00:00Z');
  // 90 分走って取り消された run (timeout) は失敗。2 回続けば異常
  const timedOut = healthOf('a.yml', [gh(2, 'cancelled', 90), gh(1, 'failure', 5)], { nowMs, minStreak: 2 });
  assert.equal(timedOut.failureStreak, 2);
  assert.equal(timedOut.unhealthy, true);
  assert.equal('workflow' in timedOut, false);
  // 直後に潰された cancelled (2 分) は失敗に数えない
  const superseded = healthOf('a.yml', [gh(2, 'cancelled', 2), gh(1, 'failure', 5)], { nowMs, minStreak: 2 });
  assert.equal(superseded.failureStreak, 1);
  assert.equal(superseded.unhealthy, false);

  // 判定: health を持つ workflow だけ数える。cron の取得に失敗した workflow は健全とみなさず ok にならない
  const wf = (file, health, schedules = [{ cron: '0 0 * * *', jst: '' }]) => ({ file, schedules, ...(health ? { health } : {}) });
  const good = judgeHealth([wf('a.yml', timedOut), wf('b.yml', superseded), wf('manual.yml', null, [])], []);
  assert.deepEqual(good.unhealthy.map((r) => r.workflow), ['a.yml']);
  assert.equal(good.checked, 2);
  assert.equal(good.ok, false);
  const clean = judgeHealth([wf('b.yml', superseded)], []);
  assert.equal(clean.ok, true);
  const noFetch = judgeHealth([wf('b.yml', superseded), wf('c.yml', null)], [{ file: 'c.yml', kind: 'schedule', error: 'HTTP 502' }]);
  assert.equal(noFetch.fetchErrors.length, 1);
  assert.equal(noFetch.ok, false);
  // 全イベントの履歴の取得失敗 (kind: runs) は cron の健全性に関わらない
  assert.equal(judgeHealth([wf('b.yml', superseded)], [{ file: 'b.yml', kind: 'runs', error: 'x' }]).ok, true);
});

// ── isScheduled ──────────────────────────────────────────────────────────────

test('cron を持つ workflow だけを scheduled と判定する', async () => {
  const { isScheduled } = await import('../workflow-health-core.mjs');
  assert.equal(isScheduled('on:\n  schedule:\n    - cron: "0 18 * * *"\n'), true);
  assert.equal(isScheduled('on:\n  push:\n    branches: [develop]\n'), false);
  // コメント内の schedule: を拾わない (拾うと対象が水増しされる)
  assert.equal(isScheduled('on:\n  push:\n# schedule:\n#   - cron: "0 1 * * *"\n'), false);
  // schedule はあるが cron が無い (ありえない形だが、片方だけでは判定しない)
  assert.equal(isScheduled('on:\n  schedule:\n'), false);
});

test('実在の workflow で scheduled 判定が妥当な件数になる', async () => {
  const { isScheduled } = await import('../workflow-health-core.mjs');
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
  const dir = path.join(root, '.github/workflows');
  const all = fs.readdirSync(dir).filter((f) => f.endsWith('.yml'));
  const scheduled = all.filter((f) => isScheduled(fs.readFileSync(path.join(dir, f), 'utf8')));
  // 全部でも 0 でもない = 判定が実際に効いている
  assert.ok(scheduled.length > 5, `scheduled が ${scheduled.length} 件しか無い = 判定が厳しすぎる`);
  assert.ok(scheduled.length < all.length, 'すべてを scheduled と判定している = 判定が効いていない');
  // 既知の cron が漏れていない
  // ★ai-content / blog の日次生成ループは 2026-08-21 に削除した。列挙は readdirSync なので
  //   監視対象は自動で追従するが、この allowlist だけは実在する cron に差し替える。
  //   backlog-loop は 2026-09-27 に日次 cron をやめた (手動起動のみ)。
  for (const known of ['fetch-metrics-weekly.yml', 'cloudflare-usage-daily.yml']) {
    assert.ok(scheduled.includes(known), `${known} が scheduled から漏れている`);
  }
});

// ── workflow の配線 ──────────────────────────────────────────────────────────

// 監査の配線 (cron・鮮度・アフィリエイト・認証付き計測のどれかが異常なら失敗) は、2026-10-26 に週次レビューへ移した
// 台本 ci-health.sh の振る舞いテスト (.claude/scripts/management/__tests__/weekly-audits.test.mjs) が持つ。

test('R2鮮度監査がaffiliate GA4 latestを公開read pathから監視する', async () => {
  const { WATCHED } = await import('../../ci/audit-r2-freshness.mjs');
  const target = WATCHED.find((entry) => entry.key === 'state/ads/ga4-affiliate/latest.json');
  assert.ok(target, 'affiliate GA4 latestがR2鮮度監査から漏れている');
  assert.equal(target.maxAgeDays, 10);
});

test('findSupersededDispatches: ジョブ 0 件で取り消された手動起動を拾い、後の成功・ジョブあり・窓の外・schedule は拾わない', async () => {
  const { findSupersededDispatches } = await import('../workflow-health-core.mjs');
  const d = (id, conclusion, createdAt, jobCount, event = 'workflow_dispatch') => ({ id, event, conclusion, createdAt, jobCount });
  const found = findSupersededDispatches(
    [
      { workflow: 'sync-snapshots.yml', runs: [d(1, 'cancelled', '2026-08-12T10:00:00Z', 0)] },
      { workflow: 'generate-ogp-images.yml', runs: [d(2, 'success', '2026-08-12T12:00:00Z', null), d(3, 'cancelled', '2026-08-12T10:00:00Z', 0)] },
      { workflow: 'data-refresh.yml', runs: [d(4, 'cancelled', '2026-08-12T10:00:00Z', 3)] },
      { workflow: 'publish-blog.yml', runs: [d(5, 'cancelled', '2026-08-09T10:00:00Z', 0)] },
      { workflow: 'r2-isr-gc.yml', runs: [d(6, 'cancelled', '2026-08-12T10:00:00Z', 0, 'schedule')] },
    ],
    { nowMs: NOW },
  );
  assert.deepEqual(found, [{ workflow: 'sync-snapshots.yml', runId: 1, createdAt: '2026-08-12T10:00:00Z' }]);
});
