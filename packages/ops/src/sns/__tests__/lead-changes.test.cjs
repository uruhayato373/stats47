// 意図: 題材の候補を「首位が入れ替わった・接戦だった」実測だけで並べ、比べられない年を数えないこと。
const assert = require('node:assert/strict');
const test = require('node:test');
const { leadChangeStats, leadChangeScore } = require('../lib/lead-changes.cjs');

const { PREFECTURES, NATIONAL_AREA_CODE } = require('../../../../area/mirror/prefectures.cjs');
const codes = PREFECTURES.map((p) => p.prefCode);
/** 年ごとに、上位 3 県 (13 東京・27 大阪・01 北海道) の値を決め、残りは小さい値で埋める */
const year = (y, tokyo, osaka, hokkaido) => codes.map((c, i) => ({
  areaCode: c, areaName: c, yearCode: y + '100000',
  value: c === '13000' ? tokyo : c === '27000' ? osaka : c === '01000' ? hokkaido : 100 - i,
}));

test('首位の交代・最も近づいた年・上位の県の順位の動きを数える', () => {
  const rows = [...year('2015', 1503, 1502, 746), ...year('2016', 1429, 1460, 708), ...year('2017', 914, 1030, 478), ...year('2018', 561, 579, 50), ...year('2019', 542, 517, 270)];
  const s = leadChangeStats(rows);
  assert.deepEqual([s.years, s.from, s.to, s.changes, s.leader], [5, '2015', '2019', 2, '13000']);
  assert.deepEqual([s.closest.year, s.closest.gap, s.closest.first], ['2015', 1, '13000']);
  assert.deepEqual(s.swing, { name: '01000', worst: 47, now: 3 }, '北海道は 2018 年に値 50 で最下位へ落ちていた');
  assert.deepEqual(s.flags, []);
  assert.ok(leadChangeScore(s) > leadChangeScore({ ...s, changes: 12 }), '交代が多すぎる題材は下げる');
  assert.equal(leadChangeScore({ ...s, changes: 0 }), 0, '首位が動かない題材は候補にしない');
});

test('5 年に満たない・都道府県が揃わない年は比べない。全国や市区町村の行は混ぜない', () => {
  const four = [...year('2015', 3, 2, 1), ...year('2016', 3, 2, 1), ...year('2017', 3, 2, 1), ...year('2018', 3, 2, 1)];
  assert.equal(leadChangeStats(four), null);
  const partial = [...four, ...year('2019', 3, 2, 1), ...year('2021', 3, 2, 1).slice(0, 40), { areaCode: NATIONAL_AREA_CODE, areaName: '全国', yearCode: '2019', value: 9e9 }, { areaCode: '13101', areaName: '千代田区', yearCode: '2019', value: 9e9 }];
  const s = leadChangeStats(partial);
  assert.deepEqual([s.years, s.changes], [5, 0]);
  assert.deepEqual(s.flags, ['年が飛んでいる', '47 都道府県が揃わない年がある']);
});
