import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readJson, sha256 } from '../node-io.mjs';

test('sha256 は文字列とバイト列で同じ値を返す (台帳の SHA と照合できる)', () => {
  const known = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  assert.equal(sha256('abc'), known);
  assert.equal(sha256(Buffer.from('abc')), known);
});

test('readJson は無い・壊れたファイルを空として扱わずに止まる', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stats47-node-io-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'a.json');
  assert.throws(() => readJson(file), /ENOENT/);
  fs.writeFileSync(file, '{');
  assert.throws(() => readJson(file), SyntaxError);
  fs.writeFileSync(file, '{"値":1}');
  assert.deepEqual(readJson(file), { 値: 1 });
});
