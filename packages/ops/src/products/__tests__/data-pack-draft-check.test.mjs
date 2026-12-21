import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLpNote, checkPromo, LP_SECTIONS, NOTE_SECTIONS } from '../lib/data-pack-draft-check.mjs';

const ctx = { priceYen: 980, deliveryVersion: 'v4-r2', exampleIds: ['overnight-demand'], figureFiles: ['overnight-demand.png'], included: ['CSV（44指標）'], extraCounts: [], clientWork: false, countsByProduct: { 'P-01': [134] } };
const lp = (over = {}) => ['# LP 非公開原稿', '販売版 v4-r2', ...LP_SECTIONS.map((s) => `## ${s}\n${over[s] ?? (s === '価格表示' ? '¥980' : s === '完成見本' ? 'overnight-demand overnight-demand.png' : '本文。44指標')}\n現行LPとの差分理由: x`)].join('\n');
const note = ['# note 非公開', ...NOTE_SECTIONS.map((s) => `## ${s}\n本文`)].join('\n');
const article = '本文'.repeat(450);
const promo = (x = '短い投稿', extra = '') => `# 非公開原稿\n## 1. ランキングの案内文\na\n## 2. 商品紹介文\na\n## 3. note 無料部分の要約\na\n## 4. 無料解説記事の本文\n## 見る図\n${article}\n## 5. X 投稿案\n\n${x}\n\n（文字数）\n## 6. 見本図の構成と出典\na\n## 7. 購入への誘導文\na${extra}\n## 8. 媒体別の配信計画\n| 媒体 | 計測方法 |\n`;

test('正しい原稿は合格する', () => {
  assert.deepEqual(checkLpNote({ lp: lp(), note, ctx }).failures, []);
  assert.deepEqual(checkPromo({ promo: promo(), ctx }).failures, []);
});

test('価格・販売版・図・項目・指標数・利用範囲の不一致を捉える', () => {
  assert.match(checkLpNote({ lp: lp({ 価格表示: '¥1,980' }), note, ctx }).failures.join(), /販売価格 980/);
  assert.match(checkLpNote({ lp: lp().replace('v4-r2', 'v9'), note, ctx }).failures.join(), /販売版 v4-r2/);
  assert.match(checkLpNote({ lp: lp({ 完成見本: 'overnight-demand other.png' }), note, ctx }).failures.join(), /販売版に無い図: other.png/);
  assert.match(checkLpNote({ lp: lp().replace('## 購入先', '## 買う場所'), note, ctx }).failures.join(), /LPの項目なし: 購入先/);
  assert.match(checkLpNote({ lp: lp({ 導入: '60指標を収録' }), note, ctx }).failures.join(), /販売版に無い指標数: 60指標/);
  assert.deepEqual(checkLpNote({ lp: lp({ 関連品との差: 'P-01 は134指標' }), note, ctx }).failures, [], '名指しした関連商品の数は許す');
  assert.match(checkLpNote({ lp: lp({ 導入: '134指標' }), note, ctx }).failures.join(), /134指標/, '名指しなしでは他商品の数を許さない');
  assert.match(checkLpNote({ lp: lp({ 使い方: '完成した表を顧客に提出できます' }), note, ctx }).failures.join(), /ライセンス外/);
  assert.match(checkLpNote({ lp: lp(), note: null, ctx }).failures.join(), /note原稿なし/);
});

test('X投稿の字数・解説記事の長さ・UTM・非公開の明記を捉える', () => {
  assert.match(checkPromo({ promo: promo('あ'.repeat(141)), ctx }).failures.join(), /141 字/);
  assert.match(checkPromo({ promo: promo().replace(article, '短い'), ctx }).failures.join(), /無料解説記事が/);
  assert.match(checkPromo({ promo: promo('x', '\nhttps://stats47.jp/products/a?utm_source=x'), ctx }).failures.join(), /UTM/);
  assert.match(checkPromo({ promo: promo().replace('非公開', '公開'), ctx }).failures.join(), /非公開の明記なし/);
});
