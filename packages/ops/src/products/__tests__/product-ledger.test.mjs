import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLedger, buildProductIndex, collectProducts, lineOf, noteNetYen, renderLedgerMarkdown } from '../lib/product-ledger.mjs';

const fee = { cardProcessingRate: 0.05, platformRate: 0.1 };
const line = (id, match, extra = {}) => ({ id, name: id, stance: 'keep', nextReviewOn: '2026-12-30', match, ...extra });
const strategy = {
  fees: { note: fee },
  lines: [
    line('pack', { channel: 'note', status: ['published'], productClass: 'theme' }),
    line('note', { channel: 'note', status: ['published'] }),
    line('kdp', { channel: 'kdp', status: ['live'] }),
  ],
  agenda: [{ topic: '導線', question: 'どこから来るか', evidenceNeeded: 'クリック' }],
};
const articles = [
  { key: 'a', title: 'A', isPaid: true, priceJpy: 1980, status: 'published', vertical: 'product-sales', noteUrl: 'https://note.com/stats47/n/n1' },
  { key: 'free', title: 'F', isPaid: false, status: 'published' },
  { key: 'b', title: 'B', isPaid: true, priceJpy: 300, status: 'draft', noteUrl: null },
];
const listings = { 'K-1': { id: 'K-1', title: 'K', priceYen: 800, publicationStage: 'live' } };
const priceHistory = { experiments: [{ id: 'PRICE-A', status: 'running', reviewOn: '2026-11-01' }], changes: [{ productKey: 'a', fromYen: 5000, toYen: 1980, status: 'applied', appliedAt: 'x' }] };

const build = () => buildLedger({
  strategy,
  products: collectProducts({ articles, listings, productIndex: new Map([['a', { productId: 'P-01', productClass: 'theme', components: [], issues: [] }]]) }),
  dashboard: { period: { start: 's', end: 'e' }, articles: [{ noteId: 'n1', pageViews: 7, salesJpy: 0 }] },
  salesObservations: [{ channel: 'kdp', productId: 'K-1', units: 2, netRevenueYen: 413 }],
  priceHistory,
  asOf: '2026-11-04',
});

test('有料の商品だけを読み、価格は元の台帳の値を使う', () => {
  const products = collectProducts({ articles, listings });
  assert.deepEqual(products.map((p) => [p.channel, p.key, p.priceYen]), [['note', 'a', 1980], ['note', 'b', 300], ['kdp', 'K-1', 800]]);
});

test('商品群は上から最初に当たったものにし、当たらなければ null', () => {
  assert.equal(lineOf(strategy.lines, { channel: 'note', status: 'published', productClass: 'theme', requiresProductId: true, classificationIssues: [], priceYen: 1980 }), 'pack');
  assert.equal(lineOf(strategy.lines, { channel: 'note', status: 'published', priceYen: 4980 }), 'note');
  assert.equal(lineOf(strategy.lines, { channel: 'kdp', status: 'withdrawn', priceYen: 500 }), null);
});

test('keys を持つ商品群は、そのキーの商品だけを先に取る', () => {
  const lines = [
    line('kit', { channel: 'note', status: ['draft', 'published'], keys: ['kit'] }),
    line('pack', { channel: 'note', status: ['published'], vertical: 'product-sales' }),
  ];
  const product = { channel: 'note', status: 'published', vertical: 'product-sales', priceYen: 1980 };
  assert.equal(lineOf(lines, { ...product, key: 'kit' }), 'kit');
  assert.equal(lineOf(lines, { ...product, key: 'other' }), 'pack');
});

test('どの商品群にも入らない商品を未分類として出す', () => {
  assert.deepEqual(build().unassigned, ['note:b']);
});

test('note の手取りは事務手数料を引いた額に利用料をかける', () => {
  assert.equal(noteNetYen(1980, fee), 1692);
  assert.equal(noteNetYen(4980, fee), 4257);
});

test('測れない閲覧は 0 にせず null のままにする', () => {
  const ledger = build();
  assert.equal(ledger.products.find((p) => p.key === 'K-1').pageViews, null);
  assert.equal(ledger.lines.find((l) => l.id === 'kdp').pageViews, null);
  assert.equal(ledger.lines.find((l) => l.id === 'kdp').salesYen, 413);
  assert.equal(ledger.products.find((p) => p.key === 'a').pageViews, 7);
});

test('価格の変更と判定の期日が台帳と要約に出る', () => {
  const ledger = build();
  assert.deepEqual(ledger.products.find((p) => p.key === 'a').lastPriceChange, { fromYen: 5000, toYen: 1980, appliedAt: 'x' });
  assert.equal(ledger.experiments[0].due, true);
  const md = renderLedgerMarkdown(ledger, strategy);
  assert.match(md, /判定の期日が来た価格実験\*\*: PRICE-A/);
  assert.match(md, /導線/);
  assert.match(md, /未計測/);
});

// ---- 商品IDによる分類 (DATA-PACK-CLASSIFY-01) ----

const realStrategyLines = [
  line('muni-data', { channel: 'note', status: ['published'], productClass: 'municipality' }),
  line('data-pack-theme', { channel: 'note', status: ['published'], productClass: 'theme' }),
  line('data-pack-all', { channel: 'note', status: ['published'], productClass: 'all-in-one' }),
  line('data-pack-cross', { channel: 'note', status: ['published'], productClass: 'cross' }),
  line('note-short', { channel: 'note', status: ['published'], maxYen: 979 }),
];
const catalog = {
  landings: [
    { productId: 'MUNI-X', articleKey: 'muni-x' },
    { productId: 'P-01', articleKey: 'pack-1' },
    { productId: 'P-12', articleKey: 'pack-all' },
  ],
  packs: { 'P-01': { productClass: 'theme', status: 'approved' }, 'P-12': { productClass: 'all-in-one', status: 'cataloged' } },
  standalone: [{ id: 'MUNI-X', articleKey: 'muni-x', productClass: 'municipality' }],
};
const salesArticle = (key, priceJpy) => ({ key, title: key, isPaid: true, priceJpy, status: 'published', vertical: 'product-sales', noteUrl: null });
const classify = (articles, cat = catalog) => {
  const products = collectProducts({ articles, listings: {}, productIndex: buildProductIndex(cat) });
  return products.map((p) => [p.key, lineOf(realStrategyLines, p)]);
};

test('未登録の市区町村商品は価格を変えても商品群に入らず、未分類になる (980/1000/1001/1980/価格なし)', () => {
  for (const price of [980, 1000, 1001, 1980, null]) {
    assert.deepEqual(classify([salesArticle('muni-unregistered', price)]), [['muni-unregistered', null]], `price=${price}`);
  }
});

test('登録済みの商品は価格を上げ下げしても同じ商品群のまま', () => {
  for (const price of [300, 980, 1000, 1001, 1980, 4980, null]) {
    assert.deepEqual(classify([salesArticle('muni-x', price), salesArticle('pack-1', price), salesArticle('pack-all', price)]),
      [['muni-x', 'muni-data'], ['pack-1', 'data-pack-theme'], ['pack-all', 'data-pack-all']], `price=${price}`);
  }
});

test('記事の重複・商品IDの二重登録・分類なし・不明な商品IDは要確認にして最後の一致で上書きしない', () => {
  const dupArticle = { ...catalog, landings: [...catalog.landings, { productId: 'P-01', articleKey: 'muni-x' }] };
  assert.equal(buildProductIndex(dupArticle).get('muni-x').productId, null);
  assert.match(buildProductIndex(dupArticle).get('muni-x').issues.join(), /複数の商品ID/);
  const dupId = { ...catalog, packs: { ...catalog.packs, 'MUNI-X': { productClass: 'theme', status: 'approved' } } };
  assert.match(buildProductIndex(dupId).get('muni-x').issues.join(), /二重登録/);
  const noClass = { ...catalog, packs: { ...catalog.packs, 'P-01': { status: 'approved' } } };
  assert.match(buildProductIndex(noClass).get('pack-1').issues.join(), /主分類なし/);
  const unknown = { ...catalog, landings: [...catalog.landings, { productId: 'P-99', articleKey: 'pack-99' }] };
  assert.match(buildProductIndex(unknown).get('pack-99').issues.join(), /商品定義なし/);
  assert.deepEqual(classify([salesArticle('muni-x', 1980)], dupArticle), [['muni-x', null]]);
});

test('横断パックは構成元を参照だけし、欠落・循環・自己参照・削除済みを要確認にする', () => {
  const cross = (components, extra = {}) => ({
    ...catalog,
    landings: [...catalog.landings, { productId: 'X-01', articleKey: 'cross-1' }],
    packs: { ...catalog.packs, 'X-01': { productClass: 'cross', status: 'approved', components }, ...extra },
  });
  const comp = (productId) => ({ productId, version: 'v1', metricKeys: ['m'], year: '2024', areaUnit: 'prefecture' });
  assert.deepEqual(buildProductIndex(cross([comp('P-01'), comp('P-12')])).get('cross-1').issues, []);
  assert.deepEqual(classify([salesArticle('cross-1', 1480)], cross([comp('P-01'), comp('P-12')])), [['cross-1', 'data-pack-cross']]);
  assert.match(buildProductIndex(cross([comp('P-01')])).get('cross-1').issues.join(), /構成元が2商品未満/);
  assert.match(buildProductIndex(cross([comp('P-01'), comp('P-77')])).get('cross-1').issues.join(), /構成元の商品定義なし: P-77/);
  assert.match(buildProductIndex(cross([comp('P-01'), comp('X-01')])).get('cross-1').issues.join(), /自己参照/);
  const loop = cross([comp('P-01'), comp('X-02')], { 'X-02': { productClass: 'cross', status: 'approved', components: [comp('P-01'), comp('X-01')] } });
  assert.match(buildProductIndex(loop).get('cross-1').issues.join(), /循環/);
  const retired = cross([comp('P-01'), comp('P-12')], { 'P-12': { productClass: 'all-in-one', status: 'paused' } });
  assert.match(buildProductIndex(retired).get('cross-1').issues.join(), /停止・削除済みの構成元: P-12/);
  const missingField = cross([comp('P-01'), { productId: 'P-12' }]);
  assert.match(buildProductIndex(missingField).get('cross-1').issues.join(), /版・指標・年・地域単位/);
});

test('横断パックの売上は販売した商品にだけ計上し、構成元に足さない', () => {
  const cat = { ...catalog, landings: [...catalog.landings, { productId: 'X-01', articleKey: 'cross-1' }],
    packs: { ...catalog.packs, 'X-01': { productClass: 'cross', status: 'approved', components: [
      { productId: 'P-01', version: 'v1', metricKeys: ['m'], year: '2024', areaUnit: 'prefecture' },
      { productId: 'P-12', version: 'v1', metricKeys: ['m'], year: '2024', areaUnit: 'prefecture' }] } } };
  const arts = [{ ...salesArticle('cross-1', 1480), noteUrl: 'https://note.com/x/n/nc' }, { ...salesArticle('pack-1', 980), noteUrl: 'https://note.com/x/n/np' }];
  const ledger = buildLedger({ strategy: { ...strategy, lines: realStrategyLines }, products: collectProducts({ articles: arts, listings: {}, productIndex: buildProductIndex(cat) }),
    dashboard: { articles: [{ noteId: 'nc', pageViews: 5, salesJpy: 1480 }, { noteId: 'np', pageViews: 3, salesJpy: 0 }] },
    salesObservations: [], priceHistory: { experiments: [], changes: [] }, asOf: '2026-12-21' });
  assert.equal(ledger.products.find((p) => p.key === 'pack-1').salesYen, 0);
  assert.equal(ledger.lines.find((l) => l.id === 'data-pack-cross').salesYen, 1480);
  assert.equal(ledger.lines.find((l) => l.id === 'data-pack-theme').salesYen, 0);
  assert.equal(ledger.products.reduce((t, p) => t + (p.salesYen ?? 0), 0), 1480);
});

test('分類できない販売記事は理由つきで未分類に出し、¥300 の記事群に流さない', () => {
  const ledger = buildLedger({ strategy: { ...strategy, lines: realStrategyLines },
    products: collectProducts({ articles: [salesArticle('muni-unregistered', 300)], listings: {}, productIndex: buildProductIndex(catalog) }),
    dashboard: null, salesObservations: [], priceHistory: { experiments: [], changes: [] }, asOf: '2026-12-21' });
  assert.deepEqual(ledger.unassigned, ['note:muni-unregistered']);
  assert.match(ledger.unassignedReasons['note:muni-unregistered'], /販売記事に商品IDの対応なし/);
});
