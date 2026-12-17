import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PREFECTURES } from '../../../../packages/area/src/data';
import { reproducesValues, staleLinesOf } from '../audit-chart-axes';

test('tells a rounding difference from a changed value', () => {
  const observed = new Map([['01', 543.25], ['02', 1277.3]]);
  assert.equal(reproducesValues([{ code: '01', value: 543.3 }, { code: '02', value: 1277.3 }], observed), true);
  assert.equal(reproducesValues([{ code: '01', value: 543.3 }, { code: '02', value: 66733 }], observed), false);
  assert.equal(reproducesValues([{ code: '01', value: 543.3 }, { code: '03', value: 1 }], observed), false);
});

// 公開中の記事で、県の線は合っているのに「47都道府県の単純平均」の線だけが別の値 (1993 年 76.1、正しくは 69.4) だった (2026-12-17)
test('checks prefecture lines and 47-prefecture averages against the metric', () => {
  const rows = ['1993', '1994'].flatMap((yearCode, y) => PREFECTURES.map(({ prefCode }, i) => ({ yearCode, areaCode: prefCode, value: i + 1 + y * 10 })));
  const line = (label: string, first: number) => ({ label, data: [{ year: 1993, value: first }, { year: '1994', value: first + 10 }] });
  assert.deepEqual(staleLinesOf([line('沖縄県(全国1位)', 47), line('47都道府県の単純平均', 24), line('47都道府県合計', 1128)], rows), ['47都道府県合計']);
  assert.deepEqual(staleLinesOf([line('47都道府県の単純平均', 31)], rows), ['47都道府県の単純平均']);
  // 作り方の分からない線と、1 年しか重ならない線は照らさない
  assert.deepEqual(staleLinesOf([line('各年の1位', 1), { label: '沖縄県', data: [{ year: 1993, value: 1 }] }], rows), []);
});
