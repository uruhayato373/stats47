/**
 * critic の指摘の型ごとの gate 台帳 (data/blog/ledger/critic-finding-gates.json) の整合 (CRITIC-PATTERN-RECUR-01)。
 * 実行: node --test packages/ops/src/blog/__tests__/critic-finding-gates.test.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { datasetPath } from '../../../../../config/datasets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../../..');
const BLOG = path.resolve(__dirname, '..');
const types = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude/config/critic-finding-types.json'), 'utf8')).types;
const gates = JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath('blog.critic-finding-gates')), 'utf8')).types;

/** 台帳を検査する純粋関数。壊した入力で落ちることを下で固定する */
export function auditGates(typeKeys, ledger, exists) {
  const errors = [];
  for (const k of typeKeys) {
    const g = ledger[k];
    if (!g) { errors.push(`${k}: 台帳に行が無い`); continue; }
    if (!['yes', 'partial', 'none'].includes(g.gate)) errors.push(`${k}: gate は yes/partial/none`);
    if (g.gate === 'none' && !String(g.reason ?? '').trim()) errors.push(`${k}: gate なしの理由が無い`);
    if (g.gate !== 'none') {
      if (!g.files?.length) errors.push(`${k}: gate のファイルが無い`);
      for (const f of g.files ?? []) if (!exists(f)) errors.push(`${k}: ${f} が実在しない`);
    }
  }
  for (const k of Object.keys(ledger)) if (!typeKeys.includes(k)) errors.push(`${k}: 型の語彙に無い行`);
  return errors;
}
const exists = (f) => fs.existsSync(path.join(BLOG, f));

test('全ての型が gate かその理由を持ち、gate のファイルが実在する', () => {
  assert.deepEqual(auditGates(Object.keys(types), gates, exists), []);
});

test('壊した台帳は落ちる (行の欠落・理由なし・実在しないファイル・余計な型)', () => {
  const keys = ['a', 'b', 'c'];
  const bad = {
    a: { gate: 'none', reason: '' },
    b: { gate: 'yes', files: ['lint/no-such.mjs'] },
    z: { gate: 'none', reason: 'x' },
  };
  const errors = auditGates(keys, bad, exists);
  assert.equal(errors.length, 4);
});
