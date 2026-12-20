import assert from 'node:assert/strict';
import test from 'node:test';
import { findDuplicateTitleClash, judgeTitle, normalizeTitle, readMetricFields, splitQualifier } from '../title-collision.mjs';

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

test('区別子付きの新規と、区別子の無い既存の同名は、生成の前に衝突として相手を返す (validate:config の dup-title)', () => {
  const existing = [{ key: 'fire-insurance-claims-paid-count', title: '火災保険保険金支払件数', subtitle: null }];
  assert.deepEqual(findDuplicateTitleClash('火災保険保険金支払件数', '1年', existing),
    { unqualified: ['fire-insurance-claims-paid-count'], same: ['fire-insurance-claims-paid-count'] });
});

test('既存に区別子があり、新規にも区別子があれば衝突しない。新規に区別子が無ければ同名のすべてが相手になる', () => {
  const existing = [{ key: 'a', title: '病院看護師数', subtitle: '病院報告' }, { key: 'b', title: '病院看護師数（常勤）', subtitle: '常勤' }];
  assert.deepEqual(findDuplicateTitleClash('病院看護師数', '常勤・病院報告', existing), { unqualified: [], same: ['a', 'b'] });
  assert.deepEqual(findDuplicateTitleClash('病院看護師数', null, existing).unqualified, ['a', 'b']);
  assert.deepEqual(findDuplicateTitleClash('別の題', null, existing), { unqualified: [], same: [] });
});

test('手で書いた定義 (単引用符・引用符なしの鍵) も、生成器が書いた JSON 形の定義も読む', () => {
  const handWritten = `export const retailEmployees: MetricConfig = {\n  key: 'retail-employees',\n  title: '小売業従業者数',\n  note: 'title: 別の題',\n  source: {\n    statsDataId: '0000010103',\n    cdCat01: 'C350302',\n  },\n};`;
  assert.deepEqual(readMetricFields(handWritten), { key: 'retail-employees', title: '小売業従業者数', subtitle: null, statsDataId: '0000010103', cdCat01: 'C350302' });
  const generated = `export const x = {\n  "key": "fire-insurance-claims-paid-count",\n  "title": "火災保険保険金支払件数",\n  "subtitle": "1年",\n  "source": { "statsDataId": "0000010111", "cdCat01": "K2205" }\n};`;
  assert.deepEqual(readMetricFields(generated), { key: 'fire-insurance-claims-paid-count', title: '火災保険保険金支払件数', subtitle: '1年', statsDataId: '0000010111', cdCat01: 'K2205' });
  assert.equal(readMetricFields('export {};'), null);
});
