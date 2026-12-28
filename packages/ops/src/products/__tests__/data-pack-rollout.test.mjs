import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { acceptanceFailures, buildMatrix, buildPopulation, designGaps, diffBaseline, evaluateCandidates, requiredSales, summarizePhases, PHASES, deviceStatus, requiredEnvironments } from '../lib/data-pack-rollout.mjs';
import { buildRollout, loadRolloutInputs } from '../lib/data-pack-rollout-io.mjs';
import { breakEven, judgeTrial, measureProducts, noteSalesFromDaily, parseCsv } from '../lib/data-pack-measure.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../..');

const article = (key, extra = {}) => ({ key, title: key, isPaid: true, priceJpy: 980, status: 'published', vertical: 'product-sales', noteUrl: `https://note.com/x/n/n${key}`, ...extra });
const landing = (productId, articleKey, ids = ['a', 'b']) => ({ productId, articleKey, displayTitle: productId, useCases: [{ title: '比較' }], examples: ids.map((id) => ({ id })) });
const ev = (productId, ids = ['a', 'b']) => ({ productId, included: ['CSV'], examples: ids.map((id) => ({ id, figures: [{ file: `${id}.png` }] })) });
const ledgerRow = (key, productClass = 'theme', line = 'data-pack-theme') => ({ channel: 'note', key, line, productClass, salesYen: 0, pageViews: 3 });

test('母集団は公開中かつ有料の販売記事。無料見本・下書き・別分野を混ぜず、欠落と未掲載を件数と理由で残す', () => {
  const pop = buildPopulation({
    articles: [article('k1'), article('k2'), article('free', { isPaid: false }), article('draft', { status: 'draft' }), article('note', { vertical: 'note' })],
    landings: [landing('P-01', 'k1'), landing('P-02', 'k2', ['a', 'c']), landing('P-99', 'gone')],
    evidence: [ev('P-01'), ev('P-02')],
    ledgerProducts: [ledgerRow('k1'), ledgerRow('k2')],
  });
  assert.deepEqual(pop.rows.map((r) => r.articleKey), ['k1', 'k2']);
  assert.deepEqual(pop.rows[0].issues, []);
  assert.match(pop.rows[1].issues.join(), /見本の図なし: c/);
  assert.match(pop.rows[1].issues.join(), /LPに無い見本: b/);
  assert.ok(pop.anomalies.some((a) => a.kind === '未掲載' && a.ref === 'P-99'));
});

test('基準との差は追加と削除の両方を出し、削除は検収の失敗になる', () => {
  const diff = diffBaseline({ rows: [{ productId: 'P-01' }, { productId: 'P-15' }], candidates: [{ id: 'DC-01' }, { id: 'DC-09' }], baseline: { productIds: ['P-01', 'P-02'], candidateIds: ['DC-01', 'DC-02'] } });
  assert.deepEqual(diff, { addedProducts: ['P-15'], removedProducts: ['P-02'], addedCandidates: ['DC-09'], removedCandidates: ['DC-02'] });
  const failures = acceptanceFailures({ population: { anomalies: [] }, matrix: [], candidateRows: [], baselineDiff: diff });
  assert.ok(failures.some((f) => f.includes('P-02')) && failures.some((f) => f.includes('DC-02')));
});

test('必要販売数は固定費を (手取り − 対応費) で割って切り上げ、分母が 0 以下なら進めない', () => {
  assert.deepEqual(requiredSales({ costHours: { make: 2, verify: 0.5, updatePerYear: 0, supportPerSale: 0 }, netPerSaleYen: 1692, hourlyYen: 2000 }), { fixedYen: 5000, marginYen: 1692, units: 3 });
  assert.equal(requiredSales({ costHours: { make: 1, verify: 0, updatePerYear: 0, supportPerSale: 1 }, netPerSaleYen: 837, hourlyYen: 2000 }).units, null);
  assert.equal(requiredSales({ costHours: undefined, netPerSaleYen: 837, hourlyYen: 2000 }), null);
  assert.equal(breakEven({ fixedYen: 5000, netPerSaleYen: 837, supportYenPerSale: 0 }), 6);
  assert.equal(breakEven({ fixedYen: 5000, netPerSaleYen: 300, supportYenPerSale: 300 }), null);
});

test('根拠のない工程は未完了で、例外 (承認待ち・観測待ち・不適用) は完了数に足さない', () => {
  const pop = buildPopulation({ articles: [article('k1')], landings: [landing('P-01', 'k1')], evidence: [ev('P-01')], ledgerProducts: [ledgerRow('k1')] });
  const strategy = { lines: [{ id: 'data-pack-theme', stance: 'price-test' }], fees: { note: { cardProcessingRate: 0.05, platformRate: 0.1 } } };
  const empty = buildMatrix({ population: pop, strategy, sources: {}, hourlyYen: 2000 });
  assert.equal(empty[0].phases.P2.status, 'incomplete');
  assert.equal(empty[0].phases.P3.status, 'incomplete');
  assert.equal(empty[0].accepted, false);
  const summary = summarizePhases(empty);
  assert.equal(summary.find((p) => p.id === 'P3').counts.incomplete, 1);
  assert.equal(summary.find((p) => p.id === 'P0').counts.done, 1);
  const stopped = buildMatrix({ population: pop, strategy: { ...strategy, lines: [{ id: 'data-pack-theme', stance: 'stop' }] }, sources: {}, hourlyYen: 2000 });
  assert.equal(stopped[0].phases.P5.status, 'stopped');
});

test('開発候補は採否・理由・試作の検査がそろうまで未完了で、保留・見送りは試作を求めない', () => {
  const proto = { prototypes: [{ subjectId: 'DC-01', kind: 'cross-xlsx', dataMode: 'real', passed: true, checks: 12 }, { subjectId: 'DC-02', passed: false, failures: ['年の不一致'] }] };
  const rows = evaluateCandidates({ evidence: proto, candidates: [
    { id: 'DC-01', evaluation: { verdict: 'bundle', reason: '需要あり' } },
    { id: 'DC-02', evaluation: { verdict: 'included', reason: 'x' } },
    { id: 'DC-03', evaluation: { verdict: 'hold', reason: '許諾未確認', reopen: '許諾確認後' } },
    { id: 'DC-04', evaluation: { verdict: 'standalone' } },
    { id: 'DC-05' },
  ] });
  assert.deepEqual(rows.map((r) => r.status.status), ['prototype', 'incomplete', 'awaiting-approval', 'incomplete', 'incomplete']);
});

test('設計の必須項目の欠落を列挙する', () => {
  assert.deepEqual(designGaps(undefined), ['設計なし']);
  assert.ok(designGaps({ use: {}, improvement: {} }).includes('用途.buyer'));
});

test('CSV は引用符とカンマを読み、I・C・B・O を商品と配置で分け、欠測を 0 にしない', () => {
  assert.deepEqual(parseCsv('a,b\n"x,1","y""z"\n'), [{ a: 'x,1', b: 'y"z' }]);
  const refs = [
    'eventName,product_destination,product_id,link_position,cta_id,eventCount',
    'product_impression,note,n1,ranking_data_card,(not set),400',
    'product_impression,note,n1,theme_product,(not set),99',
    'product_impression,note,n1,ranking_data_card,product_detail_top,20',
    'product_impression,note,n1,ranking_data_card,product_detail_bottom,10',
    'product_click,note,n1,ranking_data_card,product_detail_bottom,2',
    'product_impression,note,nm,municipality_ranking_product,(not set),300',
    'product_impression,note,nm,municipality_ranking_pref_product,(not set),150',
  ].join('\n');
  const nav = 'nav_surface,nav_label,eventCount\nranking_product,P-01:人口,9\ntheme_product,P-01:人口,4\nranking_product,MUNI-MANUFACTURING:製造,2\n';
  const rows = [{ productId: 'P-01', noteId: 'n1', articleKey: 'k1' }, { productId: 'MUNI-MANUFACTURING', noteId: 'nm', articleKey: 'km' }];
  const m = measureProducts({ rows, week: '2026-W50', referralsCsv: refs, navCsv: nav, salesLedger: { coverage: [], observations: [] } });
  const p = m.products[0];
  assert.deepEqual([p.I, p.C, p.B, p.O], [400, 9, 30, 2]);
  assert.equal(p.CI, 9 / 400);
  assert.equal(p.byCta.product_detail_top.rate, 0);
  assert.equal(p.byCta.product_detail_bottom.rate, 0.2);
  assert.equal(p.units, null, '販売期間の網羅がない note は欠測');
  assert.deepEqual([m.products[1].I, m.products[1].C, m.products[1].B, m.products[1].OB], [450, 2, 0, null]);
  const none = measureProducts({ rows, week: null, referralsCsv: null, navCsv: null, salesLedger: null });
  assert.deepEqual([none.products[0].I, none.products[0].C, none.products[0].O], [null, null, null]);
  const covered = measureProducts({ rows, week: 'w', referralsCsv: refs, navCsv: nav, salesLedger: { coverage: [{ channel: 'note', productIds: ['k1'] }], observations: [] } });
  assert.equal(covered.products[0].units, 0, '網羅された期間の実測ゼロ');
});

test('試行の判定は 7・14 日は異常検知だけ、28 日で評価、承認時だけ 42 日まで一度延長し、各分岐に入る', () => {
  const base = { startedOn: '2027-01-10', I: 450, C: 10, O: 3, units: 3, salesCoverage: 'covered', breakEvenUnits: 3 };
  const at = (days, extra = {}) => judgeTrial({ ...base, today: new Date(Date.parse('2027-01-10') + days * 86400000).toISOString().slice(0, 10), ...extra }).verdict;
  assert.equal(judgeTrial({ ...base, startedOn: null, today: '2027-01-01' }).verdict, 'not-started');
  assert.equal(at(7), 'observing');
  assert.match(judgeTrial({ ...base, today: '2027-01-24' }).reason, /14 日目/);
  assert.equal(at(28), 'continue');
  assert.equal(at(28, { I: 200, extendApproved: true }), 'extend');
  assert.equal(at(28, { I: 200 }), 'hold');
  assert.equal(at(42, { I: 200, extendApproved: true }), 'hold');
  assert.equal(at(28, { C: 5 }), 'stop');
  assert.equal(at(28, { O: 0 }), 'fix');
  assert.equal(at(28, { units: 0 }), 'stop');
  assert.equal(at(28, { units: 1, changeSlotsLeft: 1 }), 'fix');
  assert.equal(at(28, { units: 1, changeSlotsLeft: 0 }), 'stop');
  assert.equal(at(28, { units: 4, breakEvenUnits: 6, changeSlotsLeft: 0 }), 'stop');
  assert.equal(at(28, { salesCoverage: 'missing' }), 'hold');
  assert.equal(at(28, { changedDuringTrial: true }), 'hold');
  assert.equal(at(3, { anomaly: true }), 'withdraw');
});

test('現物: 母集団は台帳から求め、基準14商品と8候補を欠かさず、商品×工程に重複がない', () => {
  const r = buildRollout(loadRolloutInputs(ROOT));
  assert.deepEqual(r.baselineDiff.removedProducts, []);
  assert.deepEqual(r.baselineDiff.removedCandidates, []);
  assert.equal(new Set(r.matrix.map((m) => m.productId)).size, r.matrix.length);
  assert.ok(r.matrix.length >= 14);
  for (const row of r.matrix) for (const ph of PHASES) assert.ok(row.phases[ph.id]?.basis, `${row.productId} ${ph.id}`);
  assert.deepEqual(r.population.anomalies, []);
});

test('現物: 欠落を意図的に作ると検収が失敗を捉える', () => {
  const inputs = loadRolloutInputs(ROOT);
  const broken = { ...inputs, designs: inputs.designs.filter((d) => d.productId !== 'P-03'), landings: inputs.landings.filter((l) => l.productId !== 'P-05') };
  const r = buildRollout(broken);
  assert.ok(r.failures.some((f) => f.startsWith('P-03 P2')), 'P-03 の設計欠落');
  assert.ok(r.failures.some((f) => f.includes('共通LPに記事キーなし')), 'P-05 の LP 欠落');
});

test('現物: 商品設計の優先順位は重複せず、全商品に設計がある', () => {
  const { designs, landings } = loadRolloutInputs(ROOT);
  const pr = designs.map((d) => d.improvement.priority);
  assert.equal(new Set(pr).size, pr.length);
  for (const l of landings) assert.ok(designs.some((d) => d.productId === l.productId), l.productId);
});

test('現物: 実行中に追加した候補 (台帳に登録しない仮の DC-99) も基準との差に出て、採否が無ければ検収が止まる', () => {
  const inputs = loadRolloutInputs(ROOT);
  const extra = { id: 'DC-99', name: '仮の追加候補', form: 'bundle', audience: '検査用', output: '検査用', check: '検査用', sources: [{ productId: 'P-01', exampleId: 'population-scale' }] };
  const r = buildRollout({ ...inputs, strategy: { ...inputs.strategy, developmentCandidates: [...inputs.strategy.developmentCandidates, extra] } });
  const added = inputs.strategy.developmentCandidates.map((c) => c.id).filter((id) => Number(id.slice(3)) > 8);
  assert.deepEqual(r.baselineDiff.addedCandidates, [...added, 'DC-99']);
  const row = r.candidateRows.find((c) => c.id === 'DC-99');
  assert.equal(row.status.status, 'incomplete');
  assert.ok(r.failures.some((f) => f.includes('DC-99')), r.failures.join('\n'));
  // 既存の候補はすべて採否と理由があり、保留・見送り以外は合格した試作がある
  for (const c of r.candidateRows.filter((x) => x.id !== 'DC-99')) assert.notEqual(c.status.status, 'incomplete', `${c.id} ${c.status.basis}`);
});

test('問いかけのリンクは商品カードの I・C と分けて数え、試行前のデータは変わらない', () => {
  const rows = [{ productId: 'MUNI-MANUFACTURING', noteId: 'nmuni', articleKey: 'muni' }];
  const referralsCsv = ['eventName,product_destination,product_id,link_position,cta_id,eventCount',
    'product_impression,note,nmuni,municipality_ranking_product,(not set),400',
    'product_impression,note,nmuni,municipality_ranking_guidance,(not set),380'].join('\n');
  const navCsv = ['nav_surface,nav_label,eventCount',
    'ranking_product,MUNI-MANUFACTURING:製造品出荷額等,5',
    'ranking_product,MUNI-MANUFACTURING:example-industry-composition,9'].join('\n');
  const [p] = measureProducts({ rows, week: 'T', referralsCsv, navCsv, salesLedger: null }).products;
  assert.equal(p.I, 400);
  assert.equal(p.C, 5);
  assert.deepEqual(p.guidance, { I: 380, C: 9, CI: 9 / 380 });
});

test('現物: 採算は手取り・返金・費用を分け、note の売上明細で公開日から観測された販売数で判定する', () => {
  const r = buildRollout(loadRolloutInputs(ROOT));
  for (const row of r.matrix.filter((x) => x.productId)) {
    const m = r.measurement.products.find((p) => p.productId === row.productId);
    assert.equal(m.salesCoverage, 'covered', `${row.productId}: 売上明細が公開日から途切れず観測されている`);
    assert.equal(row.profit.units, m.units);
    assert.ok(row.profit.netPerSaleYen > 0 && row.profit.netPerSaleYen < row.profit.listPriceYen, row.productId);
    assert.ok(row.profit.fixedCostYen > 0);
    assert.equal(row.profit.contributionYen, row.profit.netRevenueYen - row.profit.supportCostYen - row.profit.fixedCostYen);
  }
});

test('note の売上明細: 公開日から途切れずに観測された期間だけ数え、途切れ・観測前の公開は欠測にする', () => {
  const month = (start, end, rows = []) => ({ coverage: [{ start, end }], rows });
  const sale = (date, productId, quantity = 1, kind = 'sales') => ({ date, channel: 'note', productId, kind, quantity, amountYen: 980 * quantity });
  const daily = [month('2026-10-01', '2026-10-31', [sale('2026-10-20', 'nA'), sale('2026-10-25', 'nA', 2), sale('2026-10-26', 'nB')]), month('2026-11-01', '2026-11-30', [sale('2026-11-03', 'nA', 1, 'refund')])];
  assert.deepEqual(noteSalesFromDaily({ noteId: 'nA', publishedOn: '2026-10-24', daily }), { units: 2, refunds: 1, grossYen: 1960, through: '2026-11-30', from: '2026-10-24' }, '公開日より前の明細は数えない');
  assert.equal(noteSalesFromDaily({ noteId: 'nA', publishedOn: '2026-09-15', daily }), null, '公開日が観測の始まりより前なら欠測');
  const gap = [month('2026-10-01', '2026-10-31'), month('2026-11-05', '2026-11-30', [sale('2026-11-10', 'nA')])];
  assert.equal(noteSalesFromDaily({ noteId: 'nA', publishedOn: '2026-10-24', daily: gap }).through, '2026-10-31', '途切れた後の期間は数えない');
  assert.equal(noteSalesFromDaily({ noteId: 'nA', publishedOn: '2026-10-24', daily: gap }).units, 0);
  assert.equal(noteSalesFromDaily({ noteId: null, publishedOn: '2026-10-24', daily }), null);
  const rows = [{ productId: 'P-01', noteId: 'nA', articleKey: 'k', publishedOn: '2026-10-24' }];
  const m = measureProducts({ rows, week: null, referralsCsv: null, navCsv: null, salesLedger: null, noteDaily: daily }).products[0];
  assert.equal(m.units, 2);
  assert.equal(m.salesCoverage, 'covered');
  assert.equal(measureProducts({ rows, week: null, referralsCsv: null, navCsv: null, salesLedger: null }).products[0].units, null, '明細が無ければ欠測のまま');
});

test('実機確認: 追加物から要る環境を決め、同じ ZIP の SHA の記録だけで全環境 pass のときに確認済みにする', () => {
  const sha = 'a'.repeat(64);
  const cand = (files) => ({ subjectId: 'P-01', zip: { sha256: sha }, files: files.map((p) => ({ path: p, origin: 'added' })) });
  const muni = cand(['templates/comparison-template.xlsx', 'gis/join-table.csv']);
  assert.deepEqual(requiredEnvironments(muni), ['excel-win', 'excel-mac', 'qgis']);
  assert.deepEqual(requiredEnvironments(cand(['templates/pref-tile-sample.svg'])), ['powerpoint']);
  const ok = (env, extra = {}) => ({ subjectId: 'P-01', zipSha256: sha, environment: env, result: 'pass', checkedOn: '2026-12-22', checkedBy: 'owner', ...extra });
  const all = [ok('excel-win'), ok('excel-mac'), ok('qgis')];
  assert.equal(deviceStatus(muni, all).reached, true);
  assert.deepEqual(deviceStatus(muni, all.filter((c) => c.environment !== 'qgis')).missing, ['qgis'], '環境が欠ければ未確認');
  assert.equal(deviceStatus(muni, all.map((c) => ({ ...c, zipSha256: 'b'.repeat(64) }))).reached, false, '作り直す前の ZIP の確認は引き継がない');
  const failedLater = [...all, ok('excel-mac', { result: 'fail', checkedOn: '2026-12-23' })];
  assert.deepEqual(deviceStatus(muni, failedLater).failed, ['excel-mac'], '同じ環境は最後の記録を採る');
  const fixedLater = [...failedLater, ok('excel-mac', { checkedOn: '2026-12-24' })];
  assert.equal(deviceStatus(muni, fixedLater).reached, true);
  assert.equal(deviceStatus(muni, all.map((c) => ({ ...c, subjectId: 'P-02' }))).reached, false, '別の商品の記録は使わない');
  assert.equal(deviceStatus(null, all).reached, false);
  const excluded = deviceStatus(muni, all, [{ subjectId: 'P-01', reason: '登録しない', decidedOn: '2026-12-22' }]);
  assert.equal(excluded.reached, false, '差し替えないと決めた候補は、記録があっても確認済みの段階に進めない');
  assert.match(excluded.basis, /対象外.*登録しない/);
  assert.deepEqual(excluded.missing, [], '対象外の候補を確認待ちに数えない');
});
