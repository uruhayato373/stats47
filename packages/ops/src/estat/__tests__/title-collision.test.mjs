import assert from 'node:assert/strict';
import test from 'node:test';
import { judgeTitle, normalizeTitle, splitQualifier } from '../title-collision.mjs';

const rate = { key: 'compulsory-education-school-count-per-100k-6-14', title: '義務教育学校数', isRate: true };

test('同名の相手が公式の率だけなら、総数を区別子付きで残す', () => {
  assert.deepEqual(judgeTitle('義務教育学校数', [rate]), { keep: true, subtitle: '総数' });
});

test('率でない同名の指標があれば、同じ定義の重複として除き、相手を記録する', () => {
  const total = { key: 'compulsory-education-school-count', title: '義務教育学校数', isRate: false };
  assert.deepEqual(judgeTitle('義務教育学校数', [rate, total]), {
    keep: false, reason: '率でない同名の指標がある', against: ['compulsory-education-school-count'],
  });
});

test('題に分母を書いた率ではない同名 (括弧の中だけが違う) も、区別子の無い候補は除く', () => {
  const other = { key: 'kenmin-shotoku', title: '県民所得（平成27年基準）', isRate: false };
  assert.equal(judgeTitle('県民所得', [other]).keep, false);
});

test('入れ子の括弧を 1 つの区別子として読み、同じ基底の別の項目を残す', () => {
  const title = '事業所数（サービス業（他に分類されないもの））';
  assert.deepEqual(splitQualifier(title), { base: '事業所数', qualifier: 'サービス業（他に分類されないもの）' });
  assert.equal(normalizeTitle(title), '事業所数');
  assert.equal(judgeTitle(title, [{ key: 'a', title: '事業所数（製造業）', isRate: false }]).keep, true);
});

test('区別子の無い同じ題の候補は 2 つ残さず、区別子のある別の系列は残す', () => {
  assert.equal(judgeTitle('火災保険新契約件数', [], new Set(['火災保険新契約件数'])).keep, false);
  const title = '県内総生産額（建設業）';
  assert.equal(judgeTitle(title, [], new Set([title])).keep, true);
});
