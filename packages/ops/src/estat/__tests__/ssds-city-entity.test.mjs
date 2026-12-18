import assert from 'node:assert/strict';
import test from 'node:test';
import { cityTableId, judgeCity } from '../gen-ssds-configs.mjs';

const tables = {
  '0000010201': [{ code: '#A03503', name: '#A03503_65歳以上人口割合' }, { code: '#A09999', name: '#A09999_県だけの項目' }],
  '0000020301': [{ code: '#A03506', name: '#A03506_65歳以上人口割合' }],
  '0000010112': [{ code: '#X1', name: '#X1_甲' }],
  '0000010202': [{ code: '#B1', name: '#B1_乙' }],
};
const read = (id) => tables[id] ?? null;

test('市区町村表に同名の項目があれば city も出す (コードが違っても名前で突き合わせる)', () => {
  assert.deepEqual(judgeCity({ statsDataId: '0000010201', cdCat01: '#A03503' }, read), { city: true });
});

test('市区町村表に同名の項目が無ければ prefecture だけ (理由は付けない)', () => {
  assert.deepEqual(judgeCity({ statsDataId: '0000010201', cdCat01: '#A09999' }, read), { city: false });
});

test('市区町村表が無い CC (12・13) は prefecture だけ', () => {
  assert.equal(cityTableId('0000010112'), null);
  assert.equal(cityTableId('0000010213'), null);
  assert.deepEqual(judgeCity({ statsDataId: '0000010112', cdCat01: '#X1' }, read), { city: false });
});

test('市区町村表の控えが無いときは city を出さず理由を返す', () => {
  const r = judgeCity({ statsDataId: '0000010202', cdCat01: '#B1' }, read);
  assert.equal(r.city, false);
  assert.match(r.reason, /0000020302/);
});

test('県表→市区町村表の ID の対応', () => {
  assert.equal(cityTableId('0000010101'), '0000020201');
  assert.equal(cityTableId('0000010211'), '0000020311');
});
