import assert from 'node:assert/strict';
import test from 'node:test';
import { keepTrackedCandidates, prefectureRankingKey } from '../expansion-tracking.mjs';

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
