import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { parseAfterSchoolClubs } from '../lib/parse-after-school-clubs.mjs';
import { buildRows, cityResolver, SOURCES } from '../ingest-after-school-clubs.mjs';

const cities = JSON.parse(fs.readFileSync(new URL('../../../../../data/areas/master/cities.json', import.meta.url), 'utf8'));
const resolve = cityResolver(cities);
const fixture = (y) => fs.readFileSync(new URL(`./fixtures/after-school-clubs-${y}.txt`, import.meta.url), 'utf8');
const parsed = () => Object.keys(SOURCES).map(Number).map((year) => ({ year, result: parseAfterSchoolClubs(fixture(year), resolve) }));

test('4 年 × 47 県の行が作れ、年ごとの和が報告書の総合計と一致する', () => {
  const p = parsed();
  const sum = (rows, y) => rows.filter((r) => r.yearCode === y).reduce((s, r) => s + r.value, 0);
  const waiting = buildRows(p, 'waiting');
  const registered = buildRows(p, 'registered');
  assert.equal(waiting.length, 188);
  assert.deepEqual(['2022', '2023', '2024', '2025'].map((y) => sum(waiting, y)), [15180, 16276, 17686, 16330]);
  assert.deepEqual(['2022', '2023', '2024', '2025'].map((y) => sum(registered, y)), [1392158, 1457384, 1519952, 1570645]);
});

test('指定都市・中核市の待機児童を県へ足す (県の行だけなら埼玉は 1,276 人)', () => {
  const saitama = buildRows(parsed(), 'waiting').find((r) => r.areaCode === '11000' && r.yearCode === '2025');
  assert.equal(saitama.value, 1276 + 197 + 208);
  assert.equal(saitama.rank, 2);
});

test('市の値が 1 つでも変わると、総合計か県別マップとの照合で止まる', () => {
  const broken = fixture(2025).replace(/(119 下関市\s+)86(\s+)217(\s+)△ 131/, '$187$2217$3△ 130');
  assert.notEqual(broken, fixture(2025));
  assert.throws(() => parseAfterSchoolClubs(broken, resolve), /中核市合計/);
});

test('所在県の決まらない市は足さずに止まる', () => {
  assert.throws(() => parseAfterSchoolClubs(fixture(2025), (n) => (n === '下関市' ? undefined : resolve(n))), /県が決まらない行/);
});
