import test from 'node:test';
import assert from 'node:assert/strict';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { METRIC_KEYS, METRICS, ONSEN_EXCLUDED } from '../ingest-culture-tourism.mjs';
import { ROOT, loadCatalog } from '../lib/contracts.mjs';
import { assertOnsenPage, onsenConsistentItems, onsenFiscalYear, parseOnsenPage, parseShukyoNenkan, prefCodeOf } from '../lib/parse-culture-tourism.mjs';

const { METRICS_REGISTRY } = requireTs('../../../../data-configs/src/registry.ts', import.meta.url);

const W = 12;
/** 数字を右寄せの列にした 1 行。null は空のセル。 */
const line = (label, cells) => ` ${label.padEnd(8)}${cells.map((c) => (c === null ? ' '.repeat(W) : c.toLocaleString('en-US').padStart(W))).join('')}`;
// 19 列 (湧出量は自噴・動力のみ): 保健所数, 市町村数, 温泉地数, 源泉総数, 利用自噴, 利用動力, 未利用自噴, 未利用動力, 25度未満, 25-42度, 42度以上, 水蒸気, 自噴, 動力, 宿泊施設数, 収容定員, 延宿泊, 公衆浴場, 国民保養
function page({ year = '平成１７年度', guestsTotalDelta = 0, trailingBlank = false } = {}) {
  const rows = PREFECTURES.map((p, i) => {
    const cells = [3, 20, 10 + i, 100 + i, 1, 1, 1, 1, 1, 1, 1, null, 1000 + i, 2000 + i, 5, 6, 10000 * (i + 1), 7, trailingBlank && i === 3 ? null : 8];
    return { name: p.prefName.replace(/[都府県]$/, ''), cells };
  });
  const sumCol = (c) => rows.reduce((n, r) => n + (r.cells[c] ?? 0), 0);
  const total = Array.from({ length: 19 }, (_, c) => sumCol(c));
  total[16] += guestsTotalDelta;
  const prev = total.map((n) => n + 1);
  return [
    `${year}温泉利用状況`,
    ...rows.map((r) => line(r.name, r.cells)),
    line('17年度計', total),
    line('16年度計', prev),
  ].join('\n');
}

test('年度の見出しから西暦の年度を読む (令和元年・全角数字・「１．」の接頭)', () => {
  assert.equal(onsenFiscalYear('令和６年度温泉利用状況'), 2024);
  assert.equal(onsenFiscalYear('令和元年度温泉利用状況'), 2019);
  assert.equal(onsenFiscalYear('１．平成１０年度温泉利用状況  総括表'), 1998);
});

test('県名は字の間の空白・県の省略を問わず 5 桁の地域コードにする', () => {
  assert.equal(prefCodeOf('北 海 道'), '01000');
  assert.equal(prefCodeOf('鹿 児 島'), '46000');
  assert.equal(prefCodeOf('青森'), '02000');
  assert.equal(prefCodeOf('東京都'), '13000');
  assert.equal(prefCodeOf('全国'), undefined);
});

test('温泉の 1 ページは、空のセルがあっても県の値を決め、47 県の和が年度計に合う', () => {
  const parsed = parseOnsenPage(page());
  assert.equal(parsed.fiscalYear, 2005);
  assert.equal(parsed.layout, 19);
  assert.equal(parsed.rows.size, 47);
  assert.deepEqual(parsed.rows.get('01000'), { springAreas: 10, sources: 100, flow: 3000, guests: 10000, guestsBlank: false });
  assert.doesNotThrow(() => assertOnsenPage(parsed));
  assert.ok(parsed.prevTotal, '前年度の年度計の行を読む');
});

test('国民保養の列が空の県があっても、延宿泊の列は右端の位置で決まる', () => {
  const parsed = parseOnsenPage(page({ trailingBlank: true }));
  assert.equal(parsed.rows.get('04000').guests, 40000);
  assert.doesNotThrow(() => assertOnsenPage(parsed));
});

test('県の和が年度計と違うページは落とす (列のずれを黙って通さない)', () => {
  const parsed = parseOnsenPage(page({ guestsTotalDelta: 1 }));
  assert.throws(() => assertOnsenPage(parsed), /guests の県計の和/);
});

test('翌年度のページの前年度の年度計と合わない年度・項目は外す', () => {
  const y2005 = parseOnsenPage(page());
  const y2006 = { ...parseOnsenPage(page({ year: '平成１８年度' })), prevTotal: { ...y2005.total, sources: y2005.total.sources + 1 } };
  const items = onsenConsistentItems([y2005, y2006]);
  assert.deepEqual([...items.get(2005)].sort(), ['flow', 'guests', 'springAreas'], 'sources だけ翌年度の前年度欄と違う');
  assert.deepEqual([...items.get(2006)].sort(), ['flow', 'guests', 'sources', 'springAreas'], '最新年度は自分のページの検算だけ');
});

// 宗教年鑑の表 (pdftotext -raw): 総数の行 + 47 県の行。9 列は 宗教団体の神社・寺院・教会・布教所・その他・計 と 宗教法人の神社・寺院・教会
function shukyoText({ skew = false } = {}) {
  const rows = PREFECTURES.map((p, i) => [100 + i, 200 + i, 30 + i, 4, 5, 339 + 2 * i, 90 + i, 190 + i, 20 + i]);
  const total = rows[0].map((_, c) => rows.reduce((n, r) => n + r[c], 0));
  if (skew) total[7] += 1;
  const fmt = (cells) => cells.map((n) => n.toLocaleString('en-US')).join(' ');
  const body = [
    '宗 教 団 体 （宗教法人を含む） 宗 教',
    '神 社 寺 院 教 会 布教所 その他 計 神 社 寺 院 教 会',
    '総数',
    '都道府県',
    fmt(total),
    ...PREFECTURES.map((p, i) => `${i + 1} ${[...p.prefName.replace(/[都府県]$/, '')].join(' ')} ${fmt(rows[i])}`),
  ].join('\n');
  return `${body}\n${body}`; // 文字層は同じ内容が 2 回並ぶ
}

test('宗教年鑑の表から宗教法人の神社・寺院・教会を県別に取り、総数に合わせる', () => {
  const out = parseShukyoNenkan({ tablePage: shukyoText(), datePage: '（令和 6 年 12 月 31 日現在）' });
  assert.equal(Object.keys(out.shrine).length, 47);
  assert.equal(out.shrine['01000'], 90, '宗教団体の列 (100) ではなく宗教法人の列 (90)');
  assert.equal(out.temple['47000'], 190 + 46);
  assert.equal(out.church['13000'], 20 + 12);
  assert.equal(out.national.shrine, Object.values(out.shrine).reduce((a, b) => a + b, 0));
});

test('宗教年鑑: 総数と合わない・日付が違う表は取り込まない', () => {
  assert.throws(() => parseShukyoNenkan({ tablePage: shukyoText({ skew: true }), datePage: '令和 6 年 12 月 31 日現在' }), /県計の和/);
  assert.throws(() => parseShukyoNenkan({ tablePage: shukyoText(), datePage: '令和 5 年 12 月 31 日現在' }), /令和6年12月31日現在/);
});

test('12 指標は取得定義・台帳・指標定義でつながり、温泉の外す年度は定義の年の範囲に収まる', () => {
  assert.equal(METRIC_KEYS.length, 12);
  const catalog = loadCatalog(ROOT);
  for (const key of METRIC_KEYS) {
    const config = METRICS_REGISTRY[key];
    assert.ok(config, `${key}: 指標定義がない`);
    const ref = config.source.config.provenance.openData;
    assert.equal(ref.datasetId, METRICS[key].datasetId, `${key}: datasetId`);
    const dataset = catalog.datasets.find((d) => d.id === ref.datasetId);
    assert.ok(dataset?.existingMetricKeys.includes(key), `${key}: 台帳の existingMetricKeys に無い`);
    const recipe = catalog.recipes.find((r) => r.datasetId === ref.datasetId);
    assert.ok(recipe, `${key}: 取得定義がない`);
    assert.equal(config.source.config.provenance.restore.includes(`--metric ${key} `), true, `${key}: restore のコマンドが自分のキーを指す`);
  }
  for (const [year, items] of Object.entries(ONSEN_EXCLUDED)) {
    assert.ok(Number(year) >= 1998 && Number(year) <= 2024);
    for (const item of items) assert.ok(['springAreas', 'sources', 'flow', 'guests'].includes(item));
  }
});
