import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';

const execFileAsync = promisify(execFile);
const PROJECT_ROOT = path.resolve(import.meta.dirname, '../../../..');
const SCRIPT = path.join(
  PROJECT_ROOT,
  '.claude/scripts/source-vault/source-inventory.mjs'
);
const STATE_ROOT = path.join(
  PROJECT_ROOT,
  'data/source-inventory'
);

test('all reference inventories have 100% resolution coverage', async () => {
  const { stdout } = await execFileAsync(
    process.execPath,
    [SCRIPT, 'check-all'],
    { cwd: PROJECT_ROOT }
  );
  const checked = JSON.parse(stdout);
  assert.equal(checked.length, 24);
  // S4 台帳に到達した profile は coverage 100%、未到達 (S0〜S3) は pending として列挙される
  const built = checked.filter((profile) => profile.inventory !== 'pending');
  const pending = checked.filter((profile) => profile.inventory === 'pending');
  assert.deepEqual(
    built.map((profile) => profile.profile).sort(),
    ['amusement-shop-density', 'average-income-ranking', 'capital-city-guide', 'claude-skills-guide-2026', 'finance-allocation', 'finance-assembly', 'finance-local-tax', 'finance-measures', 'finance-plan', 'finance-primer', 'finance-system', 'finance-whitepaper', 'gis-business-guide', 'japan-zue', 'kakei-marketing-2015', 'money-health-ranking', 'prefecture-databook-2021', 'prefecture-deviation', 'prefecture-ranking-consumption', 'yabai-kenmin-ranking']
  );
  assert.deepEqual(
    pending.map((profile) => profile.profile).sort(),
    ['color-japan-map', 'folktales-encyclopedia', 'tokyo-kakusa-data', 'visual-japan-data']
  );
  const finance = built.filter(({ profile }) => profile.startsWith('finance-'));
  assert.equal(finance.reduce((sum, { items }) => sum + items, 0), 609);
  for (const profile of built) {
    assert.equal(profile.valid, true);
    assert.equal(profile.coverage, 1);
    assert.ok(profile.items > 0);
  }
});

test('Japan Zue inventory preserves the audited full-candidate denominator', async () => {
  const inventoryPath = path.join(
    STATE_ROOT,
    'japan-zue/2025-26/inventory.json'
  );
  const summary = JSON.parse(
    await readFile(
      path.join(STATE_ROOT, 'japan-zue/2025-26/summary.json'),
      'utf8'
    )
  );
  assert.equal(summary.itemCount, 1429);
  assert.deepEqual(summary.byKind, {
    table: 769,
    figure: 202,
    'text-stat': 458,
  });
  assert.equal(summary.resolutionCoverage, 1);
  assert.ok((await stat(inventoryPath)).size < 1024 * 1024);
});

test('prefecture-deviation inventory resolves per authored analysis, not a rights-hold monoculture', async () => {
  // 2026-09-15 までは書誌確定前の暫定判定として全103ページを一律 rights-hold にしていた。
  // 家計調査(2016年)ベースの品目別統計等、公式一次資料へ接続できるページが大半であることが
  // 個別ページの再検証で判明したため、prefectureDeviationAnalyses() 経由の解決に置き換えた。
  const summary = JSON.parse(
    await readFile(
      path.join(STATE_ROOT, 'prefecture-deviation/2018/summary.json'),
      'utf8'
    )
  );
  assert.equal(summary.itemCount, 103);
  assert.equal(summary.resolutionCoverage, 1);
  assert.notEqual(summary.byResolution['rights-hold'], 103);
  assert.ok(!('rights-hold' in summary.byResolution));
  assert.ok(
    (summary.byResolution['combined-analysis'] ?? 0) > 0,
    'expected at least one page resolved via an official primary source'
  );
});

test('prefecture-deviation inventory follows the authored analyses and reaches only active metrics', async () => {
  // 2026-10-13 に a32 の指標を H27年基準 (per-capita-prefectural-income-h27) へ差し替えたが、
  // OCR 作業領域が無く台帳を作り直せなかったため、管理画面 /data/references は非公開の
  // prefectural-income-per-capita を接続先として出し続けた。分析企画を正本とし、台帳がずれたら止める。
  const dir = path.join(STATE_ROOT, 'prefecture-deviation/2018');
  const inventory = JSON.parse(await readFile(path.join(dir, 'inventory.json'), 'utf8'));
  const { analyses } = JSON.parse(await readFile(path.join(dir, 'analyses.json'), 'utf8'));
  const byId = new Map(analyses.map((analysis) => [analysis.id, analysis]));
  const production = new Set(['reuse-existing-metric', 'new-metric', 'combined-analysis']);
  const reached = new Set();
  for (const item of inventory.items) {
    const analysis = byId.get(item.topicHint);
    if (!analysis) {
      assert.equal(item.resolution, 'not-applicable', `${item.id} is outside analyses`);
      continue;
    }
    reached.add(analysis.id);
    assert.equal(item.resolution, analysis.resolution, `${item.id} resolution`);
    assert.equal(item.reason, analysis.resolutionReason, `${item.id} reason`);
    assert.deepEqual(item.primarySource, analysis.primarySources[0], `${item.id} primarySource`);
    assert.deepEqual(
      item.mapping,
      {
        metricKeys: analysis.metricKeys,
        surveyIds: analysis.surveyIds,
        geoScopes: analysis.geoScopes,
        contentRoles: analysis.contentRoles,
      },
      `${item.id} mapping drifted from ${analysis.id}`
    );
  }
  assert.equal(reached.size, analyses.length, 'every analysis owns at least one page');

  const productionAnalyses = analyses.filter((analysis) => production.has(analysis.resolution));
  assert.ok(productionAnalyses.length > 0);
  for (const analysis of productionAnalyses) {
    assert.ok(analysis.metricKeys.length > 0, `${analysis.id} has no metric connection`);
  }
  const keys = new Set(
    inventory.items
      .filter((item) => production.has(item.resolution))
      .flatMap((item) => item.mapping.metricKeys)
  );
  for (const key of keys) {
    const body = await readFile(path.join(PROJECT_ROOT, 'data/metrics', `${key}.ts`), 'utf8');
    assert.match(body, /["']?isActive["']?\s*:\s*true/, `${key} is not an active metric`);
  }
});

const FULL_COVERAGE_ANALYSES_PROFILES = [
  'amusement-shop-density/unknown',
  'average-income-ranking/unknown',
  'capital-city-guide/unknown',
  'gis-business-guide/2022',
  'money-health-ranking/unknown',
  'prefecture-ranking-consumption/2020',
  'yabai-kenmin-ranking/unknown',
];

test('Kindle scan books resolve every page through authored analyses, not the unreadable-page default', async () => {
  // 2026-10-08 まで論点台帳が無く、本文の読めるページまで「表紙・目次・広告・判別不能」へ一律に落ちていた。
  for (const profile of FULL_COVERAGE_ANALYSES_PROFILES) {
    const inventory = JSON.parse(
      await readFile(path.join(STATE_ROOT, profile, 'inventory.json'), 'utf8')
    );
    const unreadable = inventory.items.filter((item) => /判別不能/.test(item.reason));
    assert.equal(unreadable.length, 0, `${profile} still has default unreadable pages`);
    assert.ok(
      inventory.items.every((item) => item.topicHint.startsWith(`${inventory.sourceKey}-`)),
      `${profile} has pages outside authored analyses`
    );
  }
});

test('committed inventories contain no book body, OCR body, or local path', async () => {
  const profiles = [
    'japan-zue/2025-26',
    'prefecture-deviation/2018',
    'prefecture-databook/2021',
    'claude-skills-guide/2026',
    'kakei-marketing/2015',
    ...FULL_COVERAGE_ANALYSES_PROFILES,
  ];
  for (const profile of profiles) {
    const inventory = await readFile(
      path.join(STATE_ROOT, profile, 'inventory.json'),
      'utf8'
    );
    assert.doesNotMatch(
      inventory,
      /OCR本文|rawText|transcriptText|bookValue|scanPath|stats47-source-vault|\/Users\//
    );
  }
});
