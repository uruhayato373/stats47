import assert from 'node:assert/strict';
import { test } from 'node:test';
import { noteImageUnit, rankingChartFromNoteData, rasterSafeSvg } from '../build-ranking-type-images';

// 県コードは 1 桁・2 桁でも入力に使える (型の入力が 2 桁へ正規化する)
const codes = [...Array(47).keys()].map((i) => String(i + 1));
const noteData = (valueOf: (code: string, i: number) => number = (_, i) => 20 + i / 10) => ({
  _meta: { rankingKey: 'maximum-temperature', year: 2024 },
  copy: { canonicalTitle: '最高気温' },
  unit: '℃',
  data: codes.map((code, i) => ({ rank: i + 1, area_code: code, area_name: `県${code}`, value: valueOf(code, i) })),
});

test('固定コピーの通し番号ではなく、同値を同順位にする', () => {
  const chart = rankingChartFromNoteData(noteData((_, i) => (i < 2 ? 40 : 30 - i / 10)));
  assert.deepEqual(chart.rows.slice(0, 3).map((row) => row.rank), [1, 1, 3]);
});

test('47 県がそろわない指標は止める', () => {
  const data = noteData();
  assert.throws(() => rankingChartFromNoteData({ ...data, data: data.data.slice(0, 46) }), /47都道府県/);
});

test('PNG に焼くときだけ °C を 1 文字にする', () => {
  assert.equal(rasterSafeSvg('<text>36.2°C</text>'), '<text>36.2℃</text>');
});

// 単位が空の chart-data は、値が指標定義と同じ基準だと言える場合だけ定義の単位を補う
const emptyUnit = (key: string, value = 10) => ({
  _meta: { rankingKey: key, year: 2024, source: 'post-note-ranking' },
  data: [{ area_code: '13000', value }],
});

test('単位が空で、生成器が観測値をそのまま入れた chart-data は、指標定義の単位を補う', () => {
  assert.equal(noteImageUnit(emptyUnit('total-overnight-guests'), { unit: '人泊' }), '人泊');
});

test('chart-data が単位を書いていればそのまま使う', () => {
  assert.equal(noteImageUnit({ ...emptyUnit('x'), unit: '主世帯千世帯対' }, { unit: '別の単位' }), '主世帯千世帯対');
});

test('単位を持たない指標は、chart-data が人と書いていても単位を出さない', () => {
  assert.equal(noteImageUnit({ ...emptyUnit('total-fertility-rate'), unit: '人' }, { unit: '', unitless: true }), '');
});

test('値を書いた生成器が分からない chart-data は、単位を補わない', () => {
  const data = emptyUnit('total-overnight-guests');
  assert.equal(noteImageUnit({ ...data, _meta: { ...data._meta, source: undefined } }, { unit: '人泊' }), '');
});

test('％の指標でも 0〜100 に収まらない値は別の尺度なので、単位を補わない', () => {
  assert.equal(noteImageUnit(emptyUnit('vacant-housing-rate', 21.3), { unit: '％' }), '％');
  assert.equal(noteImageUnit(emptyUnit('vacant-housing-rate', 2130), { unit: '％' }), '');
});

test('指標定義が無い・単位が空なら省く', () => {
  assert.equal(noteImageUnit(emptyUnit('unknown'), undefined), '');
  assert.equal(noteImageUnit(emptyUnit('unknown'), { unit: '' }), '');
});
