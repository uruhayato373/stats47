import assert from 'node:assert/strict';
import test from 'node:test';
import { applyMeasurement, keepTrackedCandidates, nextBatch, prefectureRankingKey } from '../expansion-tracking.mjs';

test('採用で消えた候補を追跡する。未採用の除外項目を復活させず、再構築で二重にしない', () => {
  const tracked = { id: '01|A', statsDataId: '01', cdCat01: 'A', title: '人口', unit: '人' };
  const previous = [tracked, { ...tracked, id: '01|B', cdCat01: 'B' }];
  const pairs = new Map([['01|A', 'population']]);
  const restored = keepTrackedCandidates([], previous, pairs);
  assert.deepEqual(restored, [{ statsDataId: '01', cdCat01: 'A', name: '人口', unit: '人' }]);
  assert.deepEqual(keepTrackedCandidates(restored, previous, pairs), restored);
});

test('GSC の同名の市区町村ページや別ドメインを都道府県の実績にしない', () => {
  assert.equal(prefectureRankingKey('https://stats47.jp/ranking/a-1/'), 'a-1');
  for (const url of ['https://stats47.jp/municipalities/ranking/a-1', 'https://stats47.jp/ranking/a-1?norm=total',
    'https://stats47.jp/municipalities/ranking/a-1/01000', 'https://other.jp/ranking/a-1']) {
    assert.equal(prefectureRankingKey(url), null);
  }
});

test('公開確認日より後の確定28日だけを採用し、欠測や該当なしで前週の数字を残さない', () => {
  const entry = { trackedSince: '2026-12-15', status: 'published' };
  const period = { periodStart: '2026-12-16', periodEnd: '2027-01-12', isFinalized: true,
    windowDays: 28, coverage: { status: 'complete', presentCount: 28 } };
  const result = { clicks: 0, impressions: 23 };
  applyMeasurement(entry, period, '2027-W02', result);
  assert.equal(entry.status, 'measured');
  assert.equal(entry.gsc.clicks, 0);
  for (const invalid of [
    { periodStart: '2026-12-15', periodEnd: '2027-01-11' },
    { periodEnd: '2027-01-11' }, { isFinalized: false },
    { coverage: { status: 'partial', presentCount: 27 } },
  ]) {
    applyMeasurement(entry, { ...period, ...invalid }, '2027-W02', result);
    assert.equal(entry.gsc, null);
    assert.equal(entry.status, 'published');
  }
  applyMeasurement(entry, period, '2027-W02', result);
  applyMeasurement(entry, period, '2027-W02', undefined);
  assert.equal(entry.gsc, null);
});

test('次バッチは両方の表の版・年延長での市の行の維持を要求し、県の表示実績は要求しない (計測の関門は 2026-12-18 に外した)', () => {
  const pilot = { category: 'health', status: 'measured', trackedSince: '2026-12-15',
    gsc: { periodStart: '2026-12-16', week: '2027-W02', impressions: 1 } };
  const gap = { category: 'health', status: 'candidate', id: 'p|A', statsDataId: 'p', levelGap: true, cityMetricKey: 'x' };
  const c = { year: '2023', testedYear: '2017', cityKey: 'x', cityTable: 'm', issues: ['収録年と設定の差'],
    extension: { status: 'ok', added: 0 } };
  const audit = { checks: { 'p|A': c }, manifests: { p: '1', m: '2' } };
  const hashes = new Map(Object.entries(audit.manifests));
  const next = () => nextBatch([pilot, gap], audit, hashes, '2027-W02');
  assert.deepEqual(next(), [gap]);
  assert.deepEqual(nextBatch([pilot, gap], audit, hashes, '2027-W03'), [gap]);
  assert.deepEqual(nextBatch([gap], audit, hashes, '2027-W02'), [gap]);
  c.extension.added = 1;
  assert.deepEqual(next(), []);
  c.extension.added = 0;
  hashes.set('m', '3');
  assert.deepEqual(next(), []);
  hashes.set('m', '2');
  pilot.gsc.impressions = 0;
  assert.deepEqual(next(), [gap]);
});
