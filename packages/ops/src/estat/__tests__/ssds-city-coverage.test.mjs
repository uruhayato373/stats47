import assert from 'node:assert/strict';
import test from 'node:test';
import { findCoverageDrift } from '../ssds-city-coverage.mjs';

const row = (code, title) => ({ 表ID: '0000020201', コード: code, 指標: title });

test('未対応の項目が台帳とそろっていれば指摘が無い', () => {
  assert.deepEqual(findCoverageDrift([row('A1', '甲')], { '0000020201|A1': { title: '甲' } }), []);
});

test('増えた項目・公開済みになった項目・題の変更・重複を見逃さない', () => {
  const items = { '0000020201|A1': { title: '甲' }, '0000020201|A2': { title: '乙' } };
  const errors = findCoverageDrift([row('A1', '甲 (新)'), row('A3', '丙'), row('A3', '丙')], items).join('\n');
  assert.match(errors, /題が変わった: 0000020201\|A1/);
  assert.match(errors, /未分類: 0000020201\|A3/);
  assert.match(errors, /重複: 0000020201\|A3/);
  assert.match(errors, /公開済みか表から消えた: 0000020201\|A2/);
});
