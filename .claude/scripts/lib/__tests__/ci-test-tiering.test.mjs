import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { classifyPrQualityPaths } from '../../../../packages/ops/src/ci/plan-pr-quality.mjs';

test('article/image ledgers and shared writers run the admin gates', () => {
  for (const file of ['packages/ops/src/media/workspace.mjs','data/content-operations/quality.json','data/content-operations/image-templates.json']) {
    assert.equal(classifyPrQualityPaths([file]).admin, true);
  }
});

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

test('docsだけのPRは重いjobを起動しない', () => {
  const result = classifyPrQualityPaths(['docs/00_プロジェクト管理/example.md']);
  assert.deepEqual(Object.values(result), Array(Object.keys(result).length).fill(false));
});

test('ブログ原稿だけのPRは図のJSONを含んでも重いjobを起動しない', () => {
  // contents/blog は docs/ から移した公開待ちの原稿。data/*.json は図のデータでコードではない
  const result = classifyPrQualityPaths([
    'contents/blog/example/article.md',
    'contents/blog/example/data/example-ranking.json',
  ]);
  assert.deepEqual(Object.values(result), Array(Object.keys(result).length).fill(false));
  assert.equal(classifyPrQualityPaths(['contents/blog/example/images/a.png']).remote_assets, true);
});

test('webチャート変更はweb・unit・visualizationを選ぶ', () => {
  const result = classifyPrQualityPaths([
    'apps/web/src/components/stat-charts/Chart.tsx',
  ]);
  assert.equal(result.type_check, true);
  assert.equal(result.tests, true);
  assert.equal(result.web, true);
  assert.equal(result.visualization, true);
  assert.equal(result.admin, false);
  assert.equal(result.remotion, false);
});

test('adminだけの変更でweb buildを起動しない', () => {
  const result = classifyPrQualityPaths(['apps/admin/app/page.tsx']);
  assert.equal(result.admin, true);
  assert.equal(result.web, false);
  assert.equal(result.remotion, false);
});

test('共有依存の変更は利用アプリへ波及する', () => {
  const result = classifyPrQualityPaths(['packages/types/src/index.ts']);
  assert.equal(result.web, true);
  assert.equal(result.admin, true);
  assert.equal(result.remotion, true);
  assert.equal(result.packages, true);
});

test('テーマ定義 (data/themes) だけの変更も data-configs の変更として web と admin を検証する', () => {
  // data/themes の JSON は @stats47/data-configs が import する表示の SSOT。拡張子が .json でも code として扱う
  const result = classifyPrQualityPaths(['data/themes/catalogs/aging-society.json']);
  assert.equal(result.type_check, true);
  assert.equal(result.tests, true);
  assert.equal(result.packages, true);
  assert.equal(result.web, true);
  assert.equal(result.admin, true);
  assert.equal(classifyPrQualityPaths(['data/seo/keywords.json']).web, false, 'ほかの data/ は対象外');
});

test('workflow YAML か scoped-workflow テストの変更だけが重い workflow 契約を走らせる', () => {
  assert.equal(classifyPrQualityPaths(['.github/workflows/sync-snapshots.yml']).workflow_contracts, true);
  assert.equal(classifyPrQualityPaths(['.claude/scripts/lib/__tests__/data-refresh-scoped-workflow.test.mjs']).workflow_contracts, true);
  assert.equal(classifyPrQualityPaths(['.github/scripts/r2-overlay-server.mjs']).workflow_contracts, true);
  assert.equal(classifyPrQualityPaths(['.claude/scripts/lib/__tests__/r2-overlay-server.test.mjs']).workflow_contracts, true);
  assert.equal(classifyPrQualityPaths(['apps/web/src/app/page.tsx']).workflow_contracts, false);
  const pr = fs.readFileSync(path.join(ROOT, '.github/workflows/pr-quality-check.yml'), 'utf8');
  assert.match(pr, /if: needs\.changes\.outputs\.workflow_contracts == 'true'\n\s+run: \|\n\s+npm run test:scoped-workflow-contracts/);
  const weekly = fs.readFileSync(path.join(ROOT, '.github/workflows/quality-suite-weekly.yml'), 'utf8');
  assert.match(weekly, /npm run test:scoped-workflow-contracts/, '週次は差分に関係なく全数を走らせる');
});

test('CI本体変更は全jobを自己検証する', () => {
  const result = classifyPrQualityPaths(['.github/workflows/pr-quality-check.yml']);
  assert.deepEqual(Object.values(result), Array(Object.keys(result).length).fill(true));
});

test('GitのNUL区切り差分をGitHub Actions outputへ変換する', () => {
  const output = execFileSync(
    process.execPath,
    [path.join(ROOT, 'packages/ops/src/ci/plan-pr-quality.mjs'), '--stdin0'],
    {
      input: Buffer.from('apps/admin/app/page.tsx\0docs/example.md\0'),
      encoding: 'utf8',
    },
  );
  assert.match(output, /^type_check=true$/m);
  assert.match(output, /^admin=true$/m);
  assert.match(output, /^web=false$/m);
});

test('PRは差分分類、週次は全数、ローカルcommitは全体型検査省略を明記する', () => {
  const pr = fs.readFileSync(path.join(ROOT, '.github/workflows/pr-quality-check.yml'), 'utf8');
  const weekly = fs.readFileSync(path.join(ROOT, '.github/workflows/quality-suite-weekly.yml'), 'utf8');
  const precommit = fs.readFileSync(path.join(ROOT, 'apps/web/scripts/pre-commit-checks.sh'), 'utf8');

  assert.match(pr, /plan-pr-quality\.mjs --stdin0/);
  assert.match(pr, /needs\.changes\.outputs\.visualization == 'true'/);
  assert.equal(
    (pr.match(/npm run build(?: -w | --workspace(?:=| ))apps\/web/g) ?? []).length,
    1,
    'PR内のweb buildは1回だけにする',
  );
  assert.match(pr, /name: pr-web-next-build/);
  // 代表E2Eは build job が上げた成果物 (Next.js build と指標メタデータ) だけを再利用する。
  // page-quality は 2026-09-18 に PR 必須から外したので、それ以外の download を増やさない。
  const downloaded = [...pr.matchAll(/actions\/download-artifact@[^\n]*\n\s+with:\n\s+name: ([\w-]+)/g)].map((m) => m[1]);
  assert.deepEqual(
    downloaded.sort(),
    ['pr-metric-metadata', 'pr-web-next-build'],
    '代表E2Eはbuild artifactを再利用する (page-quality は 2026-09-18 に PR 必須から外した)',
  );
  assert.doesNotMatch(pr, /^  page-quality:$/m, 'page-quality は PR 必須 gate に戻さない (CI-SPEED-PAGE-QUALITY-DETERMINISTIC-01)');
  assert.match(pr, /tests\/e2e\/seo\/structured-data\.spec\.ts/);
  assert.doesNotMatch(pr, /contains\(needs\.\*\.result, 'skipped'\)/);
  assert.doesNotMatch(pr, /npm run test:coverage -w apps\/web/);
  assert.match(weekly, /schedule:/);
  assert.match(weekly, /npm run test:coverage -w apps\/web/);
  assert.match(weekly, /npx playwright test --project=e2e-chromium/);
  assert.match(weekly, /npm run build --workspace=apps\/remotion/);
  assert.match(weekly, /npm run test:e2e --workspace=apps\/admin/);
  assert.match(weekly, /needs: \[type-check, tests, admin-e2e, web-e2e, render, client-graph\]/);
  assert.match(weekly, /gh issue (?:edit|comment)/);
  assert.match(weekly, /gh issue close/);
  assert.match(precommit, /PRECOMMIT_FULL_TYPECHECK/);
});
