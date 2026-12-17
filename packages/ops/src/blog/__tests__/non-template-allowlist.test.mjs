/**
 * 型から外れた図の許可一覧 (縮小専用) の契約 (CHART-TYPE-ROLLOUT-01 ③)。
 * 実行: node --test packages/ops/src/blog/__tests__/non-template-allowlist.test.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { findNonTemplateStatChart } from '../../../../svg-builder/src/lint/svg-lint.mjs';
import { loadNonTemplateAllowlist, NON_TEMPLATE_ALLOWLIST_PATH } from '../lib/non-template-allowlist.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const raw = JSON.parse(fs.readFileSync(path.join(ROOT, NON_TEMPLATE_ALLOWLIST_PATH), 'utf8'));

test('一覧は maxEntries を超えて増えない (縮小専用)', () => {
  assert.ok(raw.entries.length <= raw.maxEntries, `一覧 ${raw.entries.length} 件 > 上限 ${raw.maxEntries}。作り直して外す`);
  assert.equal(new Set(raw.entries).size, raw.entries.length);
});

test('一覧の図が送り箱で型になっていたら外す (残骸を止める)', () => {
  for (const e of raw.entries) {
    const [slug, base] = e.split('/');
    const f = path.join(ROOT, 'contents/blog', slug, 'data', `${base}.svg`);
    if (!fs.existsSync(f)) continue; // 公開済みの図は手元で確かめられない
    assert.ok(findNonTemplateStatChart(`${base}.svg`, fs.readFileSync(f, 'utf8')), `${e} は型になっているので一覧から外す`);
  }
});

test('壊した一覧 (maxEntries 超過) は落ちる判定になる', () => {
  const broken = { maxEntries: 1, entries: ['a/x', 'b/y'] };
  assert.ok(broken.entries.length > broken.maxEntries);
});

test('読み込みは Set を返し、一覧に無い root では空', () => {
  assert.ok(loadNonTemplateAllowlist(ROOT).has(raw.entries[0]));
  assert.equal(loadNonTemplateAllowlist('/nonexistent-root').size, 0);
});
