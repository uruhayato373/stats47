import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  trialReport,
  desktopBreakdown,
  desktopReport,
  audience,
} from '../lib/adsense-trial.mjs';
import { addDays, isoWeekRange } from '../periods.mjs';

const trial = {
  status: 'running',
  id: '10000000',
  baselineStart: '2026-11-08',
  baselineEnd: '2026-12-05',
  plannedStart: '2026-12-21',
  start: '2026-12-21',
  decision: '2027-01-04',
  review: '2026-12-28',
  extensionDecision: '2027-01-11',
  autoApply: false,
  trafficPct: 50,
  lossLimitPct: 5,
};
const evidence = {
  id: trial.id,
  start: trial.start,
  through: '2027-01-03',
  sufficient: true,
  originalYen: 100,
  variantYen: 95,
  otherChanges: false,
  safety: 'clear',
};
function end(path) {
  return addDays(isoWeekRange(path.match(/\d{4}-W\d{2}/)[0]).sunday, -1);
}
function json(path) {
  const last = end(path);
  return {
    jpFinalized7d: {
      source: 'ga4',
      isFinalized: true,
      coverage: { status: 'complete' },
      periodStart: addDays(last, -6),
      periodEnd: last,
      windowDays: 7,
      kpis: { sessions: 700, engagedSessions: 490, pageviews: 1400 },
    },
  };
}
function csv(path) {
  if (path.endsWith('history.csv'))
    return ['2026-12-18', '2026-12-25'].map((date) => ({
      url: 'a',
      date,
      strategy: 'mobile',
      page_type: 'ranking',
      cls: '0.02',
      lcp_ms: '2100',
    }));
  return Array.from({ length: 14 }, (_, i) => ({
    date: addDays(end(path), -i),
    sessions: 100,
    engagedSessions: 70,
    screenPageViews: 200,
  }));
}
function check(overrides = {}, day = '2027-01-04', rows = csv) {
  return trialReport(
    { trial: { ...trial, evidence, ...overrides }, tests: [] },
    day,
    rows,
    json
  ).join('\n');
}
test('年越しの14日間、前週分を二重に算入しない。減収5%ちょうどは検討可', () => {
  assert.match(check(), /撤去を検討/);
  assert.match(check(), /14\/14日/);
  assert.match(
    check({ evidence: { ...evidence, variantYen: 94 } }),
    /減収が許容幅/
  );
  assert.match(
    check({ evidence: { ...evidence, through: '2027-01-10' } }, '2027-01-11'),
    /21\/21日/
  );
});
test('開始前、遅延、他テスト、表示事故、同時変更は誤採択しない', () => {
  assert.match(check({ status: 'planned' }), /開始記録待ち/);
  assert.match(check({ start: '2026-12-22' }), /保留/);
  assert.match(
    check({ evidence: { ...evidence, id: '80000000' } }),
    /別の試験/
  );
  assert.match(
    check({ evidence: { ...evidence, safety: 'incident' } }),
    /停止/
  );
  assert.match(
    check({ evidence: { ...evidence, otherChanges: true } }),
    /保留/
  );
  assert.match(check({ evidence: undefined }), /延長期限/);
  assert.match(
    check({ evidence: { ...evidence, sufficient: false } }, '2027-01-11'),
    /元設定/
  );
});
test('欠測・重複・UX悪化を見落とさない', () => {
  for (const bad of [
    [],
    [...csv('2027-W01/daily-clean.csv'), ...csv('2027-W01/daily-clean.csv')],
  ]) {
    const rows = (p) => (p.includes('2027-W01') ? bad : csv(p));
    assert.match(check({}, undefined, rows), /保留/);
    assert.equal(audience(trial.start, evidence.through, rows, json).days, 13);
  }
  assert.match(
    check({}, undefined, (p) =>
      csv(p).map((r) => (r.date === '2026-12-25' ? { ...r, cls: 0.27 } : r))
    ),
    /保留/
  );
  assert.match(
    check({}, undefined, (p) =>
      csv(p).map((r) =>
        r.date >= trial.start ? { ...r, screenPageViews: 0 } : r
      )
    ),
    /見送り/
  );
});
test('国内PCの3要因の和は収益差に一致する。ゼロ除算はしない', () => {
  const a = { pv: 3348, imp: 12715, yen: 407 },
    b = { pv: 3273, imp: 11298, yen: 312 };
  const parts = desktopBreakdown(a, b);
  assert.deepEqual(parts.map(Math.round), [-8, -34, -53]);
  assert.ok(Math.abs(parts.reduce((x, y) => x + y, 0) + 95) < 1e-9);
  assert.equal(desktopBreakdown(a, { ...b, imp: 0 }), null);
});
const unitMeta = (p, filters) => ({
  jobs: {
    'units-platforms-jp': {
      status: 'complete',
      periodKind: 'finalized7d',
      source: 'adsense-management-api-v2',
      currencyCode: 'JPY',
      periodStart: addDays(end(p), -6),
      periodEnd: end(p),
      isFinalized: true,
      windowDays: 7,
      rowCount: 2,
      filters,
    },
  },
});
test('国内PCの同一枠だけを比較し、国指定欠落・他端末・欠測を弾く', () => {
  const rows = (p) =>
    p.endsWith('ad-units.csv')
      ? [{ unit_id: '1', display_name: '枠A' }]
      : ['Desktop', 'Tablet'].map((PLATFORM_TYPE_CODE) => ({
          AD_UNIT_ID: '1',
          PLATFORM_TYPE_CODE,
          ESTIMATED_EARNINGS: p.includes('W50') ? 30 : 50,
          IMPRESSIONS: 1000,
        }));
  const result = (f) =>
    desktopReport({}, '2026-W50', rows, (p) => unitMeta(p, f)).join('');
  assert.match(
    result(['COUNTRY_CODE==JP']),
    /枠Aの収益は 50 → 30円（前週差 -20.0円/
  );
  assert.doesNotMatch(result([]), /枠A/);
});

test('国内PCのランキング2枠は増収でも追い、視認率の欠測と0%を区別する', () => {
  const names = [
    'stats47-ranking-incontent-mobile',
    'stats47-ranking-rail-top',
  ];
  const report = (value, changed = false) =>
    desktopReport(
      {},
      '2026-W50',
      (p) => {
        if (p.endsWith('ad-units.csv'))
          return names.map((display_name, i) => ({
            unit_id: String(i),
            display_name,
          }));
        const now = p.includes('W50');
        return names.map((_, i) => ({
          PLATFORM_TYPE_CODE: 'Desktop',
          AD_UNIT_ID: changed && !now && i === 0 ? 'old' : String(i),
          IMPRESSIONS: 100,
          ESTIMATED_EARNINGS: i ? (now ? 4 : 6) : now ? 8 : 5,
          ACTIVE_VIEW_VIEWABILITY: i ? '0.9' : now ? value : '0.4307',
        }));
      },
      (p) => unitMeta(p, ['COUNTRY_CODE==JP'])
    ).join('\n');
  // 増収でも追跡する。減収上位の右上は二重表示しない。
  assert.match(
    report('0.3873'),
    /ランキング本文の収益は 5 → 8円（前週差 3.0円.*視認率 43.07% → 38.73%/
  );
  assert.equal(report('0').match(/ランキング右上/g)?.length, 1);
  assert.match(report('0'), /43.07% → 0.00%/);
  for (const invalid of [undefined, '', '1.1', '-0.1', 'NaN'])
    assert.match(report(invalid), /ランキング本文.*視認率は比較できません/);
  assert.match(
    report('0.38', true),
    /ランキング本文は同一枠の国内PCデータ2週分を確認できません/
  );
});
