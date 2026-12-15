import test from 'node:test';
import assert from 'node:assert/strict';
import areaCodes from '../../../../area/mirror/prefectures.cjs';
import { inspectPrefectureSeries } from '../ssds-observations.mjs';

const year = y => areaCodes.PREF_AREA_CODES.map(code => ({
  '@area': code, '@time': y + '100000', '@unit': '人', $: '0',
}));
test('全国・市の行は欠測を補えず、直近の完全年と最終年は区別する', () => {
  const rows = year('2024');
  const extra = [areaCodes.NATIONAL_AREA_CODE, '01100'].map(area => ({ ...rows[0], '@area': area }));
  const check = inspectPrefectureSeries([...year('2023'), ...rows.slice(1), ...extra]);
  assert.equal(check.latestFull, '2023');
  assert.equal(check.latestComplete, false);
  assert.equal(check.fullYears, 1);
});
test('重複、単位混在、秘匿、空欄を47県の数値として扱わない', () => {
  const rows = year('2024');
  for (const patch of [{ $: '-' }, { $: ' ' }, { $: null }, { '@unit': '千人' }]) {
    assert.equal(inspectPrefectureSeries([...rows.slice(1), { ...rows[0], ...patch }]).latestFull, null);
  }
  const duplicate = inspectPrefectureSeries([...rows, rows[0]]);
  assert.deepEqual(duplicate.duplicateYears, ['2024']);
  assert.equal(duplicate.latestFull, null);
  assert.equal(inspectPrefectureSeries([]).latestComplete, false);
});
