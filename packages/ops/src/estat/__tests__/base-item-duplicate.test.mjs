import assert from 'node:assert/strict';
import test from 'node:test';
import { aliasedBaseItem, indexAliasedExisting, baseItemTwin, tableOfItemCode, distinctTitleKey, hasBasisQualifier, stripIndicatorCode } from '../base-item-duplicate.mjs';

const ind = (code, name, formula, baseItems) => [code, { code, name, formula, baseItems }];
const indicators = new Map([
  ind('#A011000', '総人口', '総人口 A1101', ['A1101']),
  ind('#D01102', '実質収支比率（都道府県財政）', '実質収支比率（都道府県財政） D2102', ['D2102']),
  ind('#A05101', '（総人口／総人口（前年度））－1', '(A1101/A1101[-1])-1', ['A1101']),
  ind('#A02101', '総人口（男）×100／総人口（女）', '総人口（男）×100／総人口（女） A110101/A110102', ['A110101', 'A110102']),
  ind('#B02301', '快晴日数（年間）', '快晴日数（年間） B4104', ['B4104']),
]);
const existing = new Map([['0000010101|A1101', ['total-population']], ['0000010104|D2102', ['real-balance-ratio']]]);

test('題名の先頭の「#符号_」を落として既存の題名と比べられる', () => {
  assert.equal(stripIndicatorCode('#A011000_総人口'), '総人口');
  assert.equal(stripIndicatorCode('#H0540101_し尿処理人口比率（－2011）'), 'し尿処理人口比率（－2011）');
  assert.equal(stripIndicatorCode('総人口'), '総人口');
});

test('基礎項目の符号の分野の文字から、基礎項目の表を決める (別の分野の項目を指す指標も辿れる)', () => {
  assert.equal(tableOfItemCode('D2102'), '0000010104');
  assert.equal(tableOfItemCode('C5701'), '0000010103');
  assert.equal(tableOfItemCode('L430102'), '0000010112');
  assert.equal(tableOfItemCode('#A011000'), null);
});

test('別の分野の基礎項目の別名 (L 表の「#」指標が C 表の項目を指す) も、基礎項目が既に指標なら重複', () => {
  const alias = new Map([['#L04414', { code: '#L04414', formula: '消費者物価地域差指数（総合） C5701', baseItems: ['C5701'] }]]);
  const twin = baseItemTwin({ statsDataId: '0000010212', cdCat01: '#L04414' }, alias, new Map([['0000010103|C5701', ['k']]]), new Set());
  assert.deepEqual(twin, { baseId: '0000010103|C5701', existing: ['k'], pending: false });
});

test('名前を付けただけの計算式は基礎項目の符号を返し、演算を含む式は返さない', () => {
  assert.equal(aliasedBaseItem(indicators.get('#A011000')), 'A1101');
  assert.equal(aliasedBaseItem(indicators.get('#A05101')), null, '前年度との割り算は同じ量と決めない');
  assert.equal(aliasedBaseItem(indicators.get('#A02101')), null, '基礎項目が 2 つの式は別の量');
  assert.equal(aliasedBaseItem(undefined), null);
});

test('基礎項目が既に指標なら、「#」付きの候補は重複として相手を返す (総人口・実質収支比率)', () => {
  const total = baseItemTwin({ statsDataId: '0000010201', cdCat01: '#A011000' }, indicators, existing, new Set());
  assert.deepEqual(total, { baseId: '0000010101|A1101', existing: ['total-population'], pending: false });
  const balance = baseItemTwin({ statsDataId: '0000010204', cdCat01: '#D01102' }, indicators, existing, new Set());
  assert.deepEqual(balance?.existing, ['real-balance-ratio']);
});

test('基礎項目がまだ候補のときも相手として返し、どちらも無ければ null', () => {
  const pending = new Set(['0000010102|B4104']);
  assert.deepEqual(baseItemTwin({ statsDataId: '0000010202', cdCat01: '#B02301' }, indicators, existing, pending),
    { baseId: '0000010102|B4104', existing: [], pending: true });
  assert.equal(baseItemTwin({ statsDataId: '0000010202', cdCat01: '#B02301' }, indicators, existing, new Set()), null);
  assert.equal(baseItemTwin({ statsDataId: '0000010201', cdCat01: '#A05101' }, indicators, existing, new Set()), null);
  assert.equal(baseItemTwin({ statsDataId: '0000010101', cdCat01: 'A1101' }, indicators, existing, new Set()), null);
});

test('基準年だけが違う項目は、符号を落としても題名の鍵が分かれ、基準年のない同名は同じ鍵になる', () => {
  const a = distinctTitleKey('C110205_県内総生産額（鉱業）（平成17年基準）');
  const b = distinctTitleKey('C111205_県内総生産額（鉱業）（平成23年基準）');
  assert.notEqual(a, b);
  assert.equal(hasBasisQualifier('C110205_県内総生産額（鉱業）（平成17年基準）'), true);
  assert.equal(hasBasisQualifier('L3111011_世帯主収入（二人以上の世帯のうち勤労者世帯）'), false);
  assert.equal(distinctTitleKey('L3111011_世帯主収入（二人以上の世帯のうち勤労者世帯）'), distinctTitleKey('L7111011_世帯主収入（二人以上の世帯のうち勤労者世帯）'));
});

test('既存の指標が「#」付きの別名を出典にしていれば、基礎項目の側の候補は別名の指標と同じ量として引ける', () => {
  const alias = new Map([['#L04414', { code: '#L04414', formula: '消費者物価地域差指数（総合） C5701', baseItems: ['C5701'] }]]);
  const index = indexAliasedExisting(new Map([['0000010212|#L04414', ['consumer-price-difference-index-overall'], ], ['0000010101|A1101', ['total-population']]]), alias);
  assert.deepEqual(index.get('0000010103|C5701'), ['consumer-price-difference-index-overall']);
  assert.equal(index.has('0000010101|A1101'), false);
});
