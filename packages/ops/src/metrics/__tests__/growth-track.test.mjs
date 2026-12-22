import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { measure, progress, splitLoss, readGrowthBoard } from '../growth-track.mjs';
import { parseCsv } from '../lib/measurement-cycle.mjs';

const root = fileURLToPath(new URL('../../../../../', import.meta.url));
const record = (state, date, due = null) => ({
  id: 'A41',
  state,
  date,
  due,
  next: due ? '再確認' : null,
  decision: '比較',
  evidence: '週報',
});
const released = record('released', '2027-03-23', '2027-04-06');
const d14 = record('d14', '2027-04-08', '2027-04-20');
const d28 = record('d28', '2027-04-20', '2027-05-18');
const d56 = record('d56', '2027-05-18', '2027-05-19');
const today = '2027-05-19';
test('公開と検証完了を区別し、年度越しや遅延時も公開日起算で追う', () => {
  assert.equal(progress([released], today).milestone, '2027-04-06');
  assert.equal(progress([released, d14], today).milestone, '2027-04-20');
  assert.equal(progress([released, d14, d28], today).milestone, '2027-05-18');
  const verified = record('verified', today);
  assert.throws(() => progress([released, verified], today));
  assert.throws(() => progress([released, d28], today));
  assert.throws(() => progress([released, { ...d14, date: '2027-04-05' }], today));
  assert.throws(() => progress([d14], today));
  assert.ok(progress([released, d14, d28, d56, verified], today).done);
});
test('見送りと保留を区別し、保留は次回の行動と理由が必須', () => {
  assert.equal(progress([record('stop', today)], today).state, 'stop');
  const blocked = record('blocked', '2027-04-01', '2027-04-12');
  assert.equal(progress([released, blocked], today).milestone, '2027-04-06');
  assert.equal(progress([released, blocked, d14], today).done, false);
  for (const bad of [
    { due: null },
    { date: '2027-04-31' },
    { next: '' },
    { evidence: '' },
    { decision: ' ' },
    { state: 'complete' },
  ]) {
    assert.throws(() => progress([{ ...blocked, ...bad }], today));
  }
});
test('週の重複、期間ずれ、欠測時に部分和やゼロで埋めない', () => {
  const weeks = ['2026-W47', '2026-W48', '2026-W49', '2026-W50'];
  const ga = weeks.map((week, i) => ({
    week,
    missing_days: '0',
    pageviews_jp7d: '100',
    sessions_jp7d: '50',
    period_start: ['2026-11-15', '2026-11-22', '2026-11-29', '2026-12-06'][i],
    period_end: ['2026-11-21', '2026-11-28', '2026-12-05', '2026-12-12'][i],
  }));
  const ads = weeks.map((week) => ({ week, earnings: '10' }));
  const overview = (key) => ({
    status: 'complete',
    isFinalized: true,
    currencyCode: 'JPY',
    periodStart: ga[weeks.indexOf(key)].period_start,
    periodEnd: ga[weeks.indexOf(key)].period_end,
  });
  const check = (a, g, fn = overview) => measure(weeks[3], a, g, fn, null);
  assert.equal(check(ads, ga).adYield, 100);
  assert.equal(check(ads, ga).clicks, null);
  assert.equal(check([...ads, ads[0]], ga).earnings, null);
  assert.equal(check(ads.slice(1), ga).earnings, null);
  assert.equal(check(ads, ga, (k) => ({ ...overview(k), isFinalized: false })).earnings, null);
  assert.equal(
    check(
      ads,
      ga.map((g) => ({ ...g, period_end: '2026-12-12' }))
    ).pv,
    null
  );
  const noGA = check(ads, ga.slice(1));
  assert.equal(noGA.adYield, null);
  assert.equal(noGA.earnings, 40);
});
test('比較集合を固定し、前期が欠けたURLに0クリックを補わない', () => {
  const csv = parseCsv(readFileSync(root + 'data/business/growth-opportunities.csv', 'utf8'));
  const loss = csv.map(splitLoss).filter(Boolean);
  assert.equal(loss.length, 86);
  assert.equal(Math.round(loss.reduce((sum, l) => sum + l.exposure, 0)), -3186);
  assert.equal(Math.round(loss.reduce((sum, l) => sum + l.ctr, 0)), -834);
  assert.equal(splitLoss(csv.at(-1)), null);
});
test('全番号を一意に照合。期限のある項目だけを通知する', () => {
  const b = readGrowthBoard(root);
  assert.equal(new Set([...b.items, ...b.targets].map((x) => x.id)).size, 210);
  for (const r of [...b.items, ...b.targets]) {
    assert.equal(r.done, r.due === null);
    assert.equal(b.snapshot.overdue.includes(r.id), Boolean(r.due && r.due < b.snapshot.date));
  }
});

test('年末計画に全件を1度ずつ割り当て、担当・工程指定で他の対象を読み込ませない', () => {
  const sprint = (...args) =>
    JSON.parse(
      execFileSync(process.execPath, ['.claude/scripts/metrics/growth-track.mjs', 'sprint', '--json', ...args], {
        cwd: root,
        encoding: 'utf8',
      })
    );
  const phases = sprint();
  assert.deepEqual(
    phases.map((p) => [p.due, p.actions, p.urls]),
    [
      ['2026-12-23', 8, 0],
      ['2026-12-24', 19, 86],
      ['2026-12-25', 14, 50],
      ['2026-12-27', 23, 0],
      ['2026-12-31', 10, 0],
    ]
  );
  const rows = phases.flatMap((p) => p.rows);
  assert.equal(rows.length, 210);
  assert.equal(new Set(rows.map((r) => r.id)).size, 210);
  assert.deepEqual(
    sprint('--phase', '2', '--owner', 'geo-analysis-curator').flatMap((p) => p.rows.map((r) => r.id)),
    ['A41']
  );
});
test('12月の実行期限を越えても、公開後の検証日は翌年に残す', () => {
  const launch = record('released', '2026-12-27', '2027-01-10');
  const first = record('d14', '2027-01-10', '2027-01-24');
  const second = record('d28', '2027-01-24', '2027-02-21');
  assert.equal(progress([launch], '2026-12-31').milestone, '2027-01-10');
  assert.equal(progress([launch, first], '2027-01-10').milestone, '2027-01-24');
  assert.equal(progress([launch, first, second], '2027-01-24').milestone, '2027-02-21');
});
