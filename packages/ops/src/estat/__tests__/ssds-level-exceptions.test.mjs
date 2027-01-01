import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { excludedIds, financeNote, unitAccepted, validateLedger } from '../ssds-level-exceptions.mjs';
import { nextBatch, verifiedProposal } from '../expansion-tracking.mjs';

const ledger = JSON.parse(fs.readFileSync(new URL('../../../../../data/estat/ssds-level-exceptions/decisions.json', import.meta.url), 'utf8'));
const audit = JSON.parse(fs.readFileSync(new URL('../../../../../data/estat/expansion-audit.json', import.meta.url), 'utf8'));
const queue = JSON.parse(fs.readFileSync(new URL('../../../../../data/estat/expansion-queue.json', import.meta.url), 'utf8')).queue;
const metricKeys = new Set(fs.readdirSync(new URL('../../../../../data/metrics/', import.meta.url))
  .filter(f => f.endsWith('.ts') && f !== 'index.ts').map(f => f.slice(0, -3)));
const ctx = { queueIds: new Set(queue.map(e => e.id)), audit, metricKeys, verifiedProposal,
  settledIds: new Set(queue.filter(e => e.status !== 'candidate').map(e => e.id)) };

test('SSDS の例外 244 件が統合・独立・対象外のどれかに分類され、実データの検査と矛盾しない', () => {
  assert.equal(ledger.decisions.length, 244);
  assert.deepEqual(validateLedger(ledger, ctx), []);
  const count = d => ledger.decisions.filter(x => x.decision === d).length;
  assert.deepEqual([count('merge'), count('independent'), count('exclude'), count('hold')], [145, 39, 60, 0]);
});

test('統合先は実在する県版キーで、保留は再検査条件を持つ', () => {
  const broken = structuredClone(ledger);
  broken.decisions.find(d => d.decision === 'merge').mergeInto = ['no-such-key'];
  Object.assign(broken.decisions.find(d => d.decision === 'exclude'), { decision: 'hold', recheck: undefined });
  const errors = validateLedger(broken, ctx);
  assert.equal(errors.length, 2);
  assert.match(errors.join('\n'), /実在しない/);
  assert.match(errors.join('\n'), /再検査条件/);
});

test('値の種類が足りない I421101 を検査を通過した扱いにせず、判断の後に増えた指摘は再判断にする', () => {
  const pass = { year: '2023', testedYear: '2023', cityTable: 't', issues: [] };
  const bad = structuredClone(audit);
  bad.checks['0000010109|I421101'] = pass;
  assert.match(validateLedger(ledger, { ...ctx, audit: bad }).join('\n'), /I421101.*検査を通過/);
  const changed = structuredClone(audit);
  changed.checks['0000010109|I421101'].issues.push('公式定義未解決');
  assert.match(validateLedger(ledger, { ...ctx, audit: changed }).join('\n'), /I421101.*再判断/);
});

test('単位の表記差は台帳が確かめた独立候補で、観測値と市側が一致するときだけ許す', () => {
  assert.equal(unitAccepted(ledger, '0000010108|H1804', '戸・件', '戸'), true);
  assert.equal(unitAccepted(ledger, '0000010108|H1804', '戸・件', '件'), false);
  assert.equal(unitAccepted(ledger, '0000010108|H7701', '‐', '件'), false);
  assert.equal(unitAccepted(ledger, '0000010101|A191002', '人', '人'), false);
});

test('統合先あり・保留・対象外の候補は、検査を通っても次バッチに出ない', () => {
  const held = excludedIds(ledger);
  assert.equal(held.size, 205);
  const pilot = { category: 'population', status: 'measured', trackedSince: '2026-12-15',
    gsc: { periodStart: '2026-12-16', week: '2027-W02', impressions: 1 } };
  const gap = { category: 'population', status: 'candidate', id: 'p|A', statsDataId: 'p', levelGap: true, cityMetricKey: 'x' };
  const c = { year: '2023', testedYear: '2023', cityKey: 'x', cityTable: 'm', issues: [] };
  const a = { checks: { 'p|A': c }, manifests: { p: '1', m: '2' } };
  const hashes = new Map(Object.entries(a.manifests));
  assert.deepEqual(nextBatch([pilot, gap], a, hashes, '2027-W02'), [gap]);
  assert.deepEqual(nextBatch([pilot, gap], a, hashes, '2027-W02', new Set(['p|A'])), []);
});

test('市町村財政は、市区町村の合計と突き合わせた項目だけ注記付きで通す', () => {
  const noted = ledger.finance.items.find(f => f.id === '0000010104|D3201');
  assert.equal(noted.comparison, 'larger');
  assert.match(financeNote(ledger, noted.id), /単純合計/);
  for (const held of ledger.finance.items.filter(f => f.decision === 'exclude')) assert.equal(financeNote(ledger, held.id), null);
  assert.equal(financeNote(ledger, '0000010104|未分類'), null);

  const uncompared = structuredClone(ledger);
  delete uncompared.finance.items.find(f => f.id === noted.id).comparison;
  assert.match(validateLedger(uncompared, ctx).join('\n'), /D3201 .*突き合わせずに採用可/);

  const heldId = ledger.finance.items.find(f => f.decision === 'exclude').id;
  const dropped = structuredClone(ledger);
  dropped.finance.items = dropped.finance.items.filter(f => f.id !== heldId);
  // 対象外の 5 件はキューの取り下げ (withdrawn) に移り、検査を作り直すと結果に載らない。検査の指摘が付いた場合を作って確かめる
  const flagged = structuredClone(audit);
  flagged.checks[heldId] = { year: '2023', surveys: [], issues: ['県集計の純計・総計を確認'], cityKey: null };
  assert.ok(validateLedger(dropped, { ...ctx, audit: flagged }).includes(`財政 ${heldId}: 未分類`));
  assert.ok(!validateLedger(ledger, { ...ctx, audit: flagged }).includes(`財政 ${heldId}: 未分類`));
});

test('定義にして公開した (候補でなくなった) 項目は検査結果が無くてよいが、候補のままなら検査結果を要る', () => {
  const noCheck = structuredClone(audit);
  delete noCheck.checks['0000010109|I421101'];
  assert.match(validateLedger(ledger, { ...ctx, audit: noCheck }).join('\n'), /I421101.*検査結果が無い/);
  const settled = { ...ctx, audit: noCheck, settledIds: new Set(['0000010109|I421101']) };
  assert.doesNotMatch(validateLedger(ledger, settled).join('\n'), /I421101.*検査結果が無い/);
});
