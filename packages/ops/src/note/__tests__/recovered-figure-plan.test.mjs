import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NATIONAL_AREA_CODE, PREFECTURE_COUNT, to5DigitPrefCode } from '../../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../../r2-storage/mirror/r2-keys.mjs';
import { Blocked, buildRecoveredChartData, buildReplacements, checkBodyAgainstCopy, competitionRanks, articleYear, targetRankingKey } from '../recovered-figure-plan.mjs';

const code = (i) => to5DigitPrefCode(i);
const values = (year, f = (i) => i, unit = '％') => ({ rows: Array.from({ length: PREFECTURE_COUNT }, (_, k) => ({ areaCode: code(k + 1), areaName: `県${k + 1}`, yearCode: String(year), value: f(k + 1), unit })) });
const article = { key: 'recovered-nx', title: '【2021年版】テスト', stats47Targets: ['/ranking/test-key'] };
const mk = (doc) => ({ fetchJson: async () => doc, now: '2026-12-02T00:00:00.000Z' });

test('固定コピーは記事の年の 47 県だけを取り、順位を競争順位で振り直す', async () => {
  const doc = values(2021, (i) => (i === 2 ? PREFECTURE_COUNT : i));
  doc.rows.push(...values(2022).rows, { areaCode: NATIONAL_AREA_CODE, areaName: '全国', yearCode: '2021', value: 1, unit: '％' });
  const c = await buildRecoveredChartData(article, { ...mk(doc), year: 2021 });
  assert.equal(c.data.length, PREFECTURE_COUNT);
  assert.deepEqual(c.data.filter((r) => r.rank === 1).map((r) => r.area_code), [code(2), code(PREFECTURE_COUNT)]);
  assert.equal(c.data.find((r) => r.area_code === code(PREFECTURE_COUNT - 1)).rank, 3);
  assert.equal(c._meta.source, 'recovered-fixed-copy');
  assert.equal(c._meta.sourceKey, statsR2Key('test-key', 'prefecture'));
  assert.equal(c.unit, '％');
  assert.ok(c.data.every((r) => r.year === 2021));
});

test('別の年へは切り替えず、年が無ければ止める', async () => {
  await assert.rejects(buildRecoveredChartData(article, { ...mk(values(2022)), year: 2021 }), (e) => e.reason === 'year-missing');
});

test('47 県に満たない・単位が不揃いなら止める。unitless は単位を空にする', async () => {
  const short = values(2021); short.rows.pop();
  await assert.rejects(buildRecoveredChartData(article, { ...mk(short), year: 2021 }), (e) => e.reason === 'rows-not-47');
  const mixed = values(2021); mixed.rows[0].unit = '人';
  await assert.rejects(buildRecoveredChartData(article, { ...mk(mixed), year: 2021 }), (e) => e.reason === 'unit-inconsistent');
  const c = await buildRecoveredChartData(article, { ...mk(mixed), year: 2021, unitless: true });
  assert.equal(c.unit, '');
});

test('年は台帳、無ければ題名から。対象は 1 件だけ', () => {
  assert.equal(articleYear(article, 2020), 2020);
  assert.equal(articleYear({ title: '【2022年度】x' }), 2022);
  assert.throws(() => articleYear({ title: '年なし' }), (e) => e instanceof Blocked);
  assert.throws(() => targetRankingKey({ stats47Targets: [] }), /targets-not-single/);
  assert.throws(() => targetRankingKey({ stats47Targets: ['/ranking/a', '/ranking/b'] }), /targets-not-single/);
  assert.equal(targetRankingKey({ stats47Targets: ['/ranking/a', '/ranking/a?x=1'] }), 'a');
  assert.deepEqual(competitionRanks([5, 5, 3]), [1, 1, 3]);
});

const chart = { data: [{ rank: 1, area_name: '宮崎県', value: 5.9 }, { rank: 2, area_name: '鹿児島県', value: 5.1 }, { rank: 3, area_name: '富山県', value: 2.3 }] };
const bodyOf = (a, b) => `<h2>データハイライト</h2><p>1位: ${a}</p><p>47位: ${b}</p>`;

test('本文の 1 位・47 位が合えば通り、桁区切りや丸めの違いは許す', () => {
  checkBodyAgainstCopy(bodyOf('宮崎県（5.9％ / 偏差値 83.2）', '富山県（2.3％ / 偏差値 29.3）'), chart);
  checkBodyAgainstCopy(bodyOf('宮崎県（6％）', '富山県（2％）'), chart);
  const big = { data: [{ rank: 1, area_name: 'A県', value: 1234567.4 }, { rank: 2, area_name: 'B県', value: 1 }] };
  checkBodyAgainstCopy(bodyOf('A県（1,234,567円）', 'B県（1円）'), big);
});

test('本文の値や県が違えば body-differs、行が無ければ body-unchecked', () => {
  assert.throws(() => checkBodyAgainstCopy(bodyOf('宮崎県（5.2％）', '富山県（2.3％）'), chart), (e) => e.reason === 'body-differs');
  assert.throws(() => checkBodyAgainstCopy(bodyOf('鹿児島県（5.9％）', '富山県（2.3％）'), chart), (e) => e.reason === 'body-differs');
  assert.throws(() => checkBodyAgainstCopy('<p>本文</p>', chart), (e) => e.reason === 'body-unchecked');
});

const fig = (src) => `<figure name="f"><img src="${src}" width="1" height="1"><figcaption></figcaption></figure>`;
const files = { map: '/m.png', top: '/t.png', region: '/r.png' };
const full = `<h2>【コロプレス地図】日本全国の分布</h2>${fig('M')}<h2>上位5：分析</h2>${fig('T')}<h2>下位5：分析</h2>${fig('B')}<h2>地域別の傾向</h2>${fig('R')}<h2>まとめ</h2>`;

test('見出しで枠を見分け、下位5 は削除(file:null)にする', () => {
  const r = buildReplacements(full, files);
  assert.deepEqual(r.replacements.map((x) => [x.oldSrc, x.file]), [['M', '/m.png'], ['T', '/t.png'], ['B', null], ['R', '/r.png']]);
  assert.deepEqual(r.untouched, []);
});

test('下位5 が無い記事、未知の見出しの画像は触らず一覧に出す', () => {
  const body = `${full.replace(/<h2>下位5[\s\S]*?<h2>地域別/, '<h2>地域別')}<h2>ランキング表</h2>${fig('X')}`;
  const r = buildReplacements(body, files);
  assert.equal(r.replacements.length, 3);
  assert.deepEqual(r.untouched.map((u) => u.src), ['X']);
});

test('枠が特定できなければ止める', () => {
  assert.throws(() => buildReplacements(full.replace(fig('M'), ''), files), (e) => e.reason === 'slots-unidentified');
  assert.throws(() => buildReplacements(full.replace(fig('T'), fig('T') + fig('T2')), files), (e) => e.reason === 'slots-unidentified');
});

test('同順位の県が「・」で並ぶ行も、全員が同順位の県なら通す', () => {
  const tie = { data: [{ rank: 1, area_name: '東京都', value: 15 }, { rank: 1, area_name: '神奈川県', value: 15 }, { rank: 3, area_name: '青森県', value: 3 }] };
  checkBodyAgainstCopy(bodyOf('東京都・神奈川県（15.0％ / 偏差値 70.9）', '青森県（3％）'), tie);
  assert.throws(() => checkBodyAgainstCopy(bodyOf('東京都・青森県（15.0％）', '青森県（3％）'), tie), (e) => e.reason === 'body-differs');
});
