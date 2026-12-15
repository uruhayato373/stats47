import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  countOpsImprovements, MIN_EVENTS_FOR_BREAKDOWN, parseCsv, renderCycleMarkdown, summarizeCloudflare,
  summarizeDimensionGaps, summarizeEngine, summarizeJourney, summarizeNavCoverage, summarizeOverdue, summarizePsi, summarizeSns,
  summarizeAdminAuditChanges, summarizeWorkContext, summarizeKpiTree, shiftIsoWeek, summarizeDataQuality, summarizePaidPurchases,
} from '../lib/measurement-cycle.mjs';
import { buildQuery, parseFilterExpr } from '../lib/ga4-query.mjs';

test('admin audit diff names what was added and removed since the previous week', () => {
  const record = (params, events, extra = {}) => ({
    audit: { customDimensions: { status: 'ok', params }, settings: { keyEvents: { status: 'ok', eventNames: events } } },
    problems: [],
    ...extra,
  });
  const diff = summarizeAdminAuditChanges({
    current: record(['a', 'c'], ['purchase'], { problems: ['GSC に届かない'] }),
    previous: record(['a', 'b'], ['purchase', 'cta_click']),
    previousWeek: '2026-W43',
  });
  assert.equal(diff.previousWeek, '2026-W43');
  assert.deepEqual(diff.customDimensions, { added: ['c'], removed: ['b'] });
  assert.deepEqual(diff.keyEvents, { added: [], removed: ['cta_click'] });
  assert.deepEqual(diff.problems, ['GSC に届かない']);
});

test('admin audit diff does not read an API failure as a removed setting', () => {
  const ok = { audit: { customDimensions: { status: 'ok', params: ['a'] } }, problems: [] };
  const failed = { audit: { customDimensions: { status: 'error' } }, problems: [] };
  assert.equal(summarizeAdminAuditChanges({ current: failed, previous: ok, previousWeek: '2026-W43' }).customDimensions, null);
  assert.equal(summarizeAdminAuditChanges({ current: ok, previous: null, previousWeek: null }).previousWeek, null);
});

test('admin audit changes reach the weekly markdown', () => {
  const state = {
    week: '2026-W44',
    sources: { ga4: { status: 'ok' } },
    adminAudit: { previousWeek: '2026-W43', customDimensions: { added: ['c'], removed: [] }, keyEvents: null, problems: [] },
    improvements: { overdue: [] },
    operations: null,
  };
  const md = renderCycleMarkdown(state);
  assert.match(md, /custom dimension: 追加 c/);
  assert.match(md, /キーイベント: 比べられない/);
});

test('csv parser keeps quoted commas so page paths with commas do not shift columns', () => {
  const rows = parseCsv('landingPage,sessions\n"/blog/a,b",12\n/blog/c,3\n');
  assert.deepEqual(rows, [{ landingPage: '/blog/a,b', sessions: '12' }, { landingPage: '/blog/c', sessions: '3' }]);
});

test('journey rate divides section transitions by the source section page views, not by all PV', () => {
  const journey = summarizeJourney({
    transitions: [
      { from_section: 'blog', to_section: 'ranking', pageViews: '30' },
      { from_section: 'themes', to_section: 'ranking', pageViews: '5' },
      { from_section: 'ranking', to_section: 'ranking', pageViews: '900' },
    ],
    pagesClean: [
      { pagePath: '/blog/a', screenPageViews: '200' },
      { pagePath: '/blog/b', screenPageViews: '100' },
      { pagePath: '/themes/x', screenPageViews: '50' },
      { pagePath: '/ranking/y', screenPageViews: '5000' },
    ],
  });
  assert.equal(journey.blogToRanking.rate, 0.1);
  assert.equal(journey.themesToRanking.rate, 0.1);
  assert.equal(journey.themesToBlog.pageViews, 0);
  // 同一セクション内の遷移は「回遊の上位」に混ぜない (ranking→ranking が常に最大で他が埋もれる)
  assert.deepEqual(journey.topCrossSection.map((r) => `${r.from}>${r.to}`), ['blog>ranking', 'themes>ranking']);
});

test('work context lists only pages above the session-weighted baseline on both shares', () => {
  const { baseline, top } = summarizeWorkContext([
    { landingPage: '(not set)', sessions: '1000', desktopShare: '0.9', workdayHoursShare: '0.9' },
    { landingPage: '/blog/work', sessions: '40', desktopShare: '0.9', workdayHoursShare: '0.8' },
    { landingPage: '/blog/home-reader', sessions: '160', desktopShare: '0.2', workdayHoursShare: '0.3' },
    { landingPage: '/blog/desk-evening', sessions: '40', desktopShare: '0.9', workdayHoursShare: '0.1' },
    { landingPage: '/blog/tiny', sessions: '10', desktopShare: '1', workdayHoursShare: '1' },
  ]);
  // (not set) は着地ページが取れない session で、baseline を汚すので除外する
  assert.equal(baseline.sessions, 250);
  assert.deepEqual(top.map((r) => r.landingPage), ['/blog/work']);
});

test('dimension gaps group absent params by event and mark which have enough volume to read', () => {
  const ledgerEntries = [
    { events: ['cta_click'], required: ['cta_id', 'content_id'], optional: [], statusKind: 'needs-registration', status: '⏳要登録' },
    { events: ['home_featured_impression', 'home_featured_click'], required: ['slot'], optional: [], statusKind: 'needs-registration', status: '⏳要登録' },
    { events: ['nav_click'], required: ['nav_surface'], optional: [], statusKind: 'registered', status: '✅登録済' },
  ];
  const gaps = summarizeDimensionGaps({
    ledgerEntries,
    registeredParams: ['nav_surface'],
    eventVolume: [
      { eventName: 'home_featured_impression', eventCount: String(MIN_EVENTS_FOR_BREAKDOWN - 10) },
      { eventName: 'home_featured_click', eventCount: '10' },
      { eventName: 'cta_click', eventCount: '3' },
    ],
  });
  assert.equal(gaps.absentParams, 3);
  assert.deepEqual(gaps.groups.map((g) => [g.events.join('+'), g.eventCount28d, g.breakdownReady]), [
    ['home_featured_impression+home_featured_click', MIN_EVENTS_FOR_BREAKDOWN, true],
    ['cta_click', 3, false],
  ]);
});

test('engine summary counts verdicts per domain and lists GSC rows by the markers they still lack', () => {
  const engine = summarizeEngine({
    verdicts: { week: '2026-W38', verdicts: [
      { domainId: 'gsc-blog-wave', label: 'effect/pending' },
      { domainId: 'gsc-improvement', label: 'effect/full' },
    ] },
    gscRows: [
      { id: 'A-01', hasPage: true, hasDeploy: true, hasTarget: true },
      { id: 'B-01', hasPage: true, hasDeploy: false, hasTarget: false },
    ],
  });
  assert.deepEqual(engine.byDomain['gsc-improvement'], { subjects: 1, byLabel: { 'effect/full': 1 } });
  assert.deepEqual(engine.gsc, { active: 2, judgeable: 1, missing: [{ id: 'B-01', missing: ['デプロイ済 YYYY-MM-DD', '[target: +N clicks]'] }], outOfScope: [] });
  // 理由付きで対象外にした行は欠落に数えず、対象外として別に出す
  const scoped = summarizeEngine({ verdicts: null, gscRows: [
    { id: 'A-01', hasPage: true, hasDeploy: true, hasTarget: true },
    { id: 'T-01', hasPage: false, hasDeploy: false, hasTarget: false, outOfScope: true },
  ] });
  assert.deepEqual(scoped.gsc, { active: 1, judgeable: 1, missing: [], outOfScope: ['T-01'] });
  // verdict が無い週は 0 件ではなく「未生成」と区別できる
  assert.equal(summarizeEngine({ verdicts: null, gscRows: [] }).verdictsWeek, null);
});

test('PSI rows with an empty score are measurement failures, not 0-point pages', () => {
  const row = (date, url, score, err = '0') => ({ date, url, strategy: 'mobile', score_performance: score, lcp_ms: '2000', violations_error: err });
  const psi = summarizePsi([
    row('2026-09-20', 'https://stats47.jp/a', '90'),
    row('2026-09-20', 'https://stats47.jp/b', '50', '2'),
    row('2026-09-20', 'https://stats47.jp/areas/01000', '', '1'),
    row('2026-09-21', 'https://stats47.jp/a', '10'), // asOf より後の行は今週に含めない
  ], '2026-09-20');
  assert.equal(psi.mobileMedianScore, 70);
  assert.deepEqual(psi.worstMobile.map((w) => w.score), [50, 90]);
  assert.equal(psi.measurementFailures, 1);
  assert.equal(psi.urlsWithErrors, 1);
  assert.equal(summarizePsi([row('2026-09-10', 'https://stats47.jp/a', '90')], '2026-09-20').status, 'stale');
});

test('Cloudflare counts only violations inside the 7-day window ending at the week end', () => {
  const cf = summarizeCloudflare(
    [
      { date: '2026-09-20', workers_requests: '100', workers_errors: '2', r2_class_a_ops: '1', r2_class_b_ops: '2', r2_egress_mb: '3', r2_storage_gb: '32.9' },
      { date: '2026-09-10', workers_requests: '999', workers_errors: '999', r2_class_a_ops: '0', r2_class_b_ops: '0', r2_egress_mb: '0', r2_storage_gb: '30' },
    ],
    [
      { date: '2026-09-20', violations: [{ severity: 'warning', title: 'R2 storage > 18GB' }] },
      { date: '2026-09-10', violations: [{ severity: 'critical', title: 'old' }] },
    ],
    '2026-09-20',
  );
  assert.equal(cf.workersRequests, 100);
  assert.equal(cf.workersErrorRate, 0.02);
  assert.deepEqual(cf.violationsBySeverity, { warning: 1 });
  assert.equal(cf.r2StorageGb, 32.9);
  assert.equal(cf.workersCpuMsPerDay, null);
  assert.equal(cf.topRoutes, null);
});

test('Cloudflare averages Worker CPU over days that have it and keeps the latest route breakdown (CF-CPU-ISR-01)', () => {
  const row = (date) => ({ date, workers_requests: '1', workers_errors: '0', r2_class_a_ops: '0', r2_class_b_ops: '0', r2_egress_mb: '0', r2_storage_gb: '1' });
  const cf = summarizeCloudflare(
    [row('2026-11-19'), row('2026-11-20')],
    [
      { date: '2026-11-19', violations: [], cpuMs: 40_000_000, topRoutes: [{ route: 'areas', cpuShare: 40, fullRendersPerUrlPerDay: 2.5 }] },
      { date: '2026-11-20', violations: [], cpuMs: 50_000_000, topRoutes: [{ route: 'ranking', cpuShare: 37.7, fullRendersPerUrlPerDay: 3.1 }] },
      { date: '2026-11-18', violations: [] },
    ],
    '2026-11-20',
  );
  assert.equal(cf.workersCpuMsPerDay, 45_000_000);
  // 5 + (45,000,000 x 30 - 30,000,000) x 0.02 / 1,000,000 = 31.4
  assert.equal(cf.workersCpuMonthlyUsd, 31.4);
  assert.equal(cf.topRoutes.date, '2026-11-20');
  assert.equal(cf.topRoutes.routes[0].route, 'ranking');
});

test('SNS keeps reach and views because Instagram no longer reports impressions', () => {
  const sns = summarizeSns([
    { platform: 'instagram', content_key: 'a', fetched_at: '2026-09-20T00:00:00Z', impressions: '', reach: '100', views: '150', likes: '3', comments: '1', shares: '0', saves: '2' },
    { platform: 'x', content_key: 'b', fetched_at: '2026-09-19T00:00:00Z', impressions: '40', likes: '1' },
  ]);
  assert.deepEqual(sns.platforms.instagram, { posts: 1, impressions: null, reach: 100, views: 150, engagements: 6 });
  assert.equal(sns.latestDate, '2026-09-20');
  assert.deepEqual(countOpsImprovements([{ section_id: 'P-01', target_metric: 'performance' }, { section_id: 'C-01', target_metric: 'cloudflare-cost' }]),
    { psi: ['P-01'], cloudflare: ['C-01'], sns: [] });
});

test('overdue uses the week end as asOf so the same week always yields the same list', () => {
  const entries = [
    { section_id: 'A-01', status: 'effect/pending', due: '2026-09-14' },
    { section_id: 'B-01', status: 'pending', due: '2026-09-20' },
    { section_id: 'C-01', status: 'pending', due: null },
  ];
  assert.deepEqual(summarizeOverdue(entries, '2026-09-20').overdue.map((e) => e.id), ['A-01']);
});

test('markdown states missing inputs instead of printing zeros', () => {
  const md = renderCycleMarkdown({
    week: '2026-W40',
    sources: { ga4: { status: 'partial', detail: 'transitions=missing' }, customDimensions: { status: 'not-run' } },
    journey: null, workContext: null, dimensionGaps: null, improvements: { active: 0, overdue: [] },
  });
  assert.match(md, /ga4 \| partial（transitions=missing）/);
  assert.doesNotMatch(md, /blog → ranking/);
});

test('ga4-query filter mini-language maps to Data API filters and rejects ambiguous input', () => {
  assert.deepEqual(parseFilterExpr('pagePath^=/themes/'), { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: '/themes/' } } });
  assert.deepEqual(parseFilterExpr('customEvent:ad_id*=1330'), { filter: { fieldName: 'customEvent:ad_id', stringFilter: { matchType: 'CONTAINS', value: '1330' } } });
  assert.deepEqual(parseFilterExpr('eventName=in:a|b'), { filter: { fieldName: 'eventName', inListFilter: { values: ['a', 'b'] } } });
  assert.throws(() => parseFilterExpr('pagePath/themes'));
  assert.throws(() => buildQuery(['--dims', 'pagePath']), /--metrics/);
  const { request } = buildQuery(['--metrics', 'sessions', '--japan', '--filter', 'pagePath==/']);
  assert.equal(request.dimensionFilter.andGroup.expressions.length, 2);
  assert.deepEqual(request.dateRanges, [{ startDate: '28daysAgo', endDate: 'yesterday' }]);
});

// NAV-CLICK-COVERAGE-01 P4 (2026-09-26): 分母は計装に依らないサイト内の移動、分子は導線名の付いたクリック
test('nav coverage divides labeled nav clicks by internal transitions and ranks unlabeled destinations', () => {
  const nav = summarizeNavCoverage({
    transitions: [{ from_section: 'blog', to_section: 'ranking', pageViews: '600' }, { from_section: 'ranking', to_section: 'ranking', pageViews: '400' }],
    navClicks: [
      { nav_surface: 'desktop-header', nav_label: 'ランキング', eventCount: '200' },
      { nav_surface: 'unlabeled', nav_label: 'ranking', eventCount: '150' },
      { nav_surface: 'unlabeled', nav_label: 'areas', eventCount: '50' },
    ],
  });
  assert.equal(nav.internalTransitions, 1000);
  assert.equal(nav.labeledClicks, 200);
  assert.equal(nav.coverage, 0.2);
  assert.equal(nav.unlabeledShare, 0.5);
  assert.deepEqual(nav.topUnlabeled.map((r) => r.label), ['ranking', 'areas']);
});

// ── KPI ツリー。意図: 舵取りの値は「重ならない窓」と比べ、取れない値は 0 ではなく理由付きで出す。

test('KPI comparison week is 4 ISO weeks back so rolling28d windows do not overlap, across year ends', () => {
  assert.equal(shiftIsoWeek('2026-W38', -4), '2026-W34');
  assert.equal(shiftIsoWeek('2027-W01', -4), '2026-W50');
});

const NODES = [
  { id: 'weekly-revenue', label: '週次収益', tier: 'nsm' },
  { id: 'search-clicks', label: '検索', tier: 'driver' },
  { id: 'paid-purchases', label: '購入', tier: 'driver' },
  { id: 'measurement-freshness', label: '鮮度', tier: 'guardrail' },
];
const kpi = (over = {}) => summarizeKpiTree({
  nodes: NODES,
  week: '2026-W38',
  asOf: '2026-09-20',
  gscHistory: [{ week: '2026-W34', clicks_rolling28d: '4360' }, { week: '2026-W37', clicks_rolling28d: '7503' }, { week: '2026-W38', clicks_rolling28d: '8810' }],
  cycleHistory: [],
  journey: { blogToRanking: { rate: 0.076 } },
  workContext: { qualifyingSessions: 3200 },
  affiliateRows: [],
  operations: { psi: { status: 'ok' }, cloudflare: { status: 'ok', violationsBySeverity: {} }, sns: { status: 'ok' } },
  authenticated: { sources: [{ source: 'a8', status: 'pass' }, { source: 'kdp', status: 'failed', code: 'auth_required' }] },
  improvementRows: [{ id: 'SEO-01', kpis: ['search-clicks'], hasTarget: true }, { id: 'OLD-01', kpis: null, hasTarget: false }],
  focusKpis: ['paid-purchases'],
  maxActive: 10,
  ...over,
});

test('search clicks compare with the non-overlapping week, not the adjacent one', () => {
  const node = kpi().nodes.find((n) => n.id === 'search-clicks');
  assert.equal(node.value, '8810');
  assert.equal(node.previous, '4360');
  assert.deepEqual(node.improvements, ['SEO-01']);
});

// 意図: 比べる相手は「直前の同じ長さの期間」。28 日の値は 4 週前 (窓が重ならない前の 28 日)、1 週間の値は前の週。
// 1 週間の値を 4 週前と比べると、直前の週からの変化が読めない (2026-12-02 オーナー決定)。
test('weekly metrics compare with the previous week, 28-day metrics with four weeks back, and each node records its compare week', () => {
  const nodes = [
    { id: 'site-circulation-rate', label: '回遊率', tier: 'driver' },
    { id: 'work-context-sessions', label: '着地', tier: 'driver' },
    { id: 'search-clicks', label: '検索', tier: 'driver' },
  ];
  const cycleHistory = [
    { week: '2026-W34', blogToRankingRate: '0.10', workContextSessions: '1000' },
    { week: '2026-W37', blogToRankingRate: '0.05', workContextSessions: '2000' },
  ];
  const t = kpi({ nodes, cycleHistory });
  const get = (id) => t.nodes.find((n) => n.id === id);
  assert.equal(get('site-circulation-rate').previous, '5.0%', '1 週間の値は前の週 (W37)');
  assert.equal(get('site-circulation-rate').compareWeek, '2026-W37');
  assert.equal(get('work-context-sessions').previous, '1000', '28 日の値は 4 週前 (W34)');
  assert.equal(get('work-context-sessions').compareWeek, '2026-W34');
  assert.equal(get('search-clicks').compareWeek, '2026-W34');
});

test('site pageviews sum four finalized weeks and compare with the non-overlapping window', () => {
  // AdSense の月額 = GA4 PV × 収益効率。PV は確定 7 日 × 4 週の和で、4 週前の窓 (重ならない) と比べる
  const weeks = ['2026-W31', '2026-W32', '2026-W33', '2026-W34', '2026-W35', '2026-W36', '2026-W37', '2026-W38'];
  const ga4Finalized = weeks.map((week, i) => ({ week, pageviews_jp7d: String(1000 * (i + 1)), missing_days: '0' }));
  const nodes = [{ id: 'site-pageviews', label: 'PV', tier: 'driver' }, { id: 'ad-yield', label: '広告', tier: 'driver' }];
  const t = kpi({ nodes, ga4Finalized });
  const pv = t.nodes.find((n) => n.id === 'site-pageviews');
  assert.equal(pv.value, String(5000 + 6000 + 7000 + 8000));
  assert.equal(pv.previous, String(1000 + 2000 + 3000 + 4000));
  // 欠測日のある週を含む窓は 28 日 PV と呼ばない
  const gap = kpi({ nodes, ga4Finalized: ga4Finalized.map((r) => (r.week === '2026-W37' ? { ...r, missing_days: '1' } : r)) });
  assert.equal(gap.nodes.find((n) => n.id === 'site-pageviews').status, 'missing');
  // 窓 (W35〜W38) が AdSense 再開 (2026-10-11 = W42) より前なので広告収益効率は値にしない (0 円と書かない)
  const yieldNode = t.nodes.find((n) => n.id === 'ad-yield');
  assert.equal(yieldNode.status, 'pending');
  assert.equal(yieldNode.value, null);
});

test('ad yield divides four post-restart AdSense weeks by GA4 Japan PV over the same 28 days', () => {
  // 再開後 4 週 (W42〜W45) がそろった週に初めて値が出る。比較窓 (W38〜W41) は再開前なので previous は null
  const weeks = ['2026-W42', '2026-W43', '2026-W44', '2026-W45'];
  const ga4Finalized = weeks.map((week) => ({ week, pageviews_jp7d: '10000', missing_days: '0' }));
  const adsenseHistory = weeks.map((week, i) => ({ week, earnings: String(50 + i * 10) }));
  const nodes = [{ id: 'ad-yield', label: '広告', tier: 'driver' }];
  const t = kpi({ nodes, week: '2026-W45', asOf: '2026-11-15', ga4Finalized, adsenseHistory });
  const node = t.nodes.find((n) => n.id === 'ad-yield');
  assert.equal(node.status, 'ok');
  assert.equal(node.value, '6.5'); // (50+60+70+80) / 40,000 PV × 1,000
  assert.equal(node.previous, null);
  // 取得に失敗した週が 1 つでもあれば欠測 (部分和を 28 日の効率と呼ばない)
  const gap = kpi({ nodes, week: '2026-W45', asOf: '2026-11-15', ga4Finalized, adsenseHistory: adsenseHistory.filter((r) => r.week !== '2026-W43') });
  const gapNode = gap.nodes.find((n) => n.id === 'ad-yield');
  assert.equal(gapNode.status, 'missing');
  assert.match(gapNode.note, /2026-W43/);
});

test('unmeasurable nodes carry a reason instead of zero', () => {
  const t = kpi({ gscHistory: [] });
  assert.equal(t.nodes.find((n) => n.id === 'search-clicks').status, 'missing');
  // 有料購入は 2026-09-27 に接続済み。入力 (販売台帳) が無ければ欠測。取得元を持たない KPI は not-connected
  assert.equal(t.nodes.find((n) => n.id === 'paid-purchases').status, 'missing');
  const unknown = kpi({ nodes: [...NODES, { id: 'future-kpi', label: '未来', tier: 'driver' }] });
  assert.equal(unknown.nodes.find((n) => n.id === 'future-kpi').status, 'not-connected');
  assert.equal(t.nodes.find((n) => n.id === 'weekly-revenue').value, null);
});

test('an expired login degrades measurement freshness even when every cron is green', () => {
  // 2026-08-28 からアフィリエイト観測が cron 緑のまま止まった経路。認証切れを鮮度に数える
  const node = kpi().nodes.find((n) => n.id === 'measurement-freshness');
  assert.equal(node.status, 'degraded');
  assert.match(node.note, /kdp\(auth_required\)/);
  const fine = kpi({ authenticated: { sources: [{ source: 'a8', status: 'pass' }] }, affiliateRows: [{ date: '2026-09-19', days: '7', affiliate_vertical: '_all', link_position: '_all', impressions: '1', clicks: '0' }] });
  assert.equal(fine.nodes.find((n) => n.id === 'measurement-freshness').status, 'ok');
});

test('improvement wiring reports unlinked rows and focus KPIs nobody is working on', () => {
  const t = kpi();
  assert.deepEqual(t.improvements.unlinked, ['OLD-01']);
  assert.deepEqual(t.improvements.noTarget, ['OLD-01']);
  assert.deepEqual(t.focusWithoutImprovements, ['paid-purchases']);
  assert.match(renderCycleMarkdown({ sources: { ga4: { status: 'ok' } }, week: '2026-W38', kpiTree: t }), /重点レーンの KPI なのに施策が 0 件: `paid-purchases`/);
});

test('data quality pass rate counts each metric once even when it fails several checks', () => {
  // 1 つの指標が item と values の両方で欠けても不合格は 1 件。別の検査の不合格も合算する
  const q = summarizeDataQuality({
    generatedAt: '2026-09-26T22:10:43Z',
    totals: { activeKeys: 100 },
    itemMissing: ['a'], valuesMissing: ['a'], stats: { missing: ['a'], drift: [{ key: 'b' }] }, recipe: { unbaked: [] },
  });
  assert.equal(q.failing, 2);
  assert.equal(q.passRate, 0.98);
  assert.deepEqual(q.byCheck, { itemMissing: 1, valuesMissing: 1, 'stats.missing': 1, 'stats.drift': 1 });
  assert.equal(summarizeDataQuality(null), null);
});

test('paid purchases are unmeasurable, not zero, while products are live and no sales flow into the ledger', () => {
  const week = { weekStart: '2026-09-14', weekEnd: '2026-09-20' };
  assert.equal(summarizePaidPurchases({ ledger: { observations: [] }, liveProductCount: 3, ...week }).status, 'unmeasurable');
  assert.equal(summarizePaidPurchases({ ledger: { observations: [] }, liveProductCount: 0, ...week }).value, '0 件');
  const sold = summarizePaidPurchases({ ledger: { observations: [{ periodEnd: '2026-09-18', netRevenueYen: 1200 }, { periodEnd: '2026-09-01', netRevenueYen: 99 }] }, liveProductCount: 3, ...week });
  assert.equal(sold.status, 'ok');
  assert.match(sold.value, /^1 件・¥1,200$/);
  assert.equal(summarizePaidPurchases({ ledger: null, liveProductCount: 3, ...week }).status, 'missing');
});

const submitted = (week, date, status, indexed, notIndexed) => ({ week, date, status, indexed, 'not-indexed': notIndexed });
const coverage = (rows, over = {}) => kpi({
  nodes: [{ id: 'index-coverage-rate', label: '登録率', tier: 'guardrail' }],
  week: '2026-W45',
  asOf: '2026-11-15',
  submittedHistory: rows,
  ...over,
}).nodes[0];

test('index coverage rate is indexed over indexed plus not-indexed from the latest captured row', () => {
  // 2026-11-06 の画面の値: 登録済み 6,729・未登録 1,977 → 77.3%
  const node = coverage([submitted('2026-W45', '2026-11-14', 'captured', '6729', '1977')]);
  assert.equal(node.status, 'ok');
  assert.equal(node.value, '77.3%');
  assert.equal(node.previous, null);
});

test('index coverage rate is unmeasured, never zero, without a record', () => {
  const absent = coverage(null);
  assert.equal(absent.status, 'missing');
  assert.equal(absent.value, null);
  assert.equal(coverage([]).status, 'missing');
  // 取得失敗の週 (status=missing・空欄) だけの記録でも値を作らない
  const onlyMissing = coverage([submitted('2026-W45', '2026-11-14', 'missing', '', '')]);
  assert.equal(onlyMissing.status, 'missing');
  assert.equal(onlyMissing.value, null);
});

test('index coverage rate does not fall back to an older captured week when the latest week is missing', () => {
  const node = coverage([
    submitted('2026-W44', '2026-11-07', 'captured', '6729', '1977'),
    submitted('2026-W45', '2026-11-14', 'missing', '', ''),
  ]);
  assert.equal(node.status, 'missing');
  assert.equal(node.value, null);
  assert.match(node.note, /2026-W45/);
});

test('index coverage rate degrades when it falls below the previous captured week, skipping missing weeks', () => {
  const rows = [
    submitted('2026-W43', '2026-10-31', 'captured', '7000', '1000'), // 87.5%
    submitted('2026-W44', '2026-11-07', 'missing', '', ''),
    submitted('2026-W45', '2026-11-14', 'captured', '6729', '1977'), // 77.3%
  ];
  const node = coverage(rows);
  assert.equal(node.status, 'degraded');
  assert.equal(node.value, '77.3%');
  assert.equal(node.previous, '87.5%');
  assert.match(node.note, /2026-W43/);
  // 上がった・同じなら悪化ではない
  const same = coverage([submitted('2026-W44', '2026-11-07', 'captured', '6729', '1977'), submitted('2026-W45', '2026-11-14', 'captured', '6729', '1977')]);
  assert.equal(same.status, 'ok');
  const up = coverage([submitted('2026-W44', '2026-11-07', 'captured', '6000', '2000'), submitted('2026-W45', '2026-11-14', 'captured', '6729', '1977')]);
  assert.equal(up.status, 'ok');
});

test('index coverage rate treats an old capture as stale, not as current', () => {
  const node = coverage([submitted('2026-W40', '2026-10-03', 'captured', '6729', '1977')]);
  assert.equal(node.status, 'stale');
});

test('SNSの再取得は最新累積だけを採用し、同じ題材の別ID・別媒体を潰さない', () => {
  const a = { platform: 'instagram', content_key: 'map', fetched_at: '2026-12-01T03:00:00Z' };
  const sns = summarizeSns([
    { ...a, sns_post_id: 10, fetched_at: '2026-12-02T03:00:00Z', views: '20', likes: '2' },
    { ...a, sns_post_id: '10', views: '10', likes: '1' },
    { ...a, sns_post_id: 11, views: '5', shares: '0' },
    { ...a, platform: 'x', impressions: '0' },
    { ...a, platform: 'x', impressions: '7', fetched_at: '2026-11-30T03:00:00Z' },
  ]);
  assert.deepEqual(sns.platforms.instagram, { posts: 2, views: 25, reach: null, impressions: null, engagements: 2 });
  assert.deepEqual(sns.platforms.x, { posts: 1, views: null, reach: null, impressions: 0, engagements: null });
  assert.deepEqual(sns.topPosts.map((r) => r.engagements), [2, 0]);
  assert.equal(sns.latestDate, '2026-12-02');
  assert.equal(summarizeSns([]).status, 'missing');
});
