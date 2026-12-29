import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { GROUPS, METRIC_KEYS, ingest } from '../ingest-prefecture-traits.mjs';
import { loadMetricConfig } from '../ingest-source-files.mjs';
import { columnWithTotal, readPrefectureNumberRows } from '../lib/parse-prefecture-traits.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const spaced = (name) => (name === '北海道' || name === '千葉県' ? name : name.replace(/[都府県]$/, '').split('').join('   '));
/** 原典と同じ形 (県名に空白・3 桁区切り・末尾に合計) の表 */
const table = ({ skip, total } = {}) => {
  const rows = PREFECTURES.filter((p) => p.prefName !== skip).map((p, i) => `${spaced(p.prefName)}   1,${String(i).padStart(3, '0')}   －`);
  return ['  ①総遺跡数', '  総数   現存', ...rows, `合   計   ${total ?? 47 * 1000 + (46 * 47) / 2}   5`].join('\n');
};

test('県名の空白と接尾辞の有無をならして 47 県の行を読み、合計と照らす', () => {
  const { values, total } = columnWithTotal(readPrefectureNumberRows(table()), 0, '総遺跡数');
  assert.equal(Object.keys(values).length, 47);
  assert.equal(values['01000'], 1000);
  assert.equal(values['47000'], 1046);
  assert.equal(total, 48081);
});

test('県が欠ける・合計が合わない・値が「－」の列は落とす', () => {
  assert.throws(() => readPrefectureNumberRows(table({ skip: '沖縄県' })), /県の行が 46/);
  assert.throws(() => columnWithTotal(readPrefectureNumberRows(table({ total: '48,082' })), 0, '総遺跡数'), /公表の合計 48082 と違う/);
  assert.throws(() => columnWithTotal(readPrefectureNumberRows(table()), 1, '現存'), /値がない/);
});

test('原本の SHA-256 が違えば何も書かずに止まる', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'traits-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const [group] = Object.values(GROUPS);
  for (const name of Object.keys(group.files)) fs.writeFileSync(path.join(dir, name), 'changed');
  const out = path.join(dir, 'report.json');
  await assert.rejects(ingest({ metrics: [group.metrics[0]], srcDir: dir, out }), /SHA-256 が違う/);
  assert.equal(fs.existsSync(out), false);
});

test('取り込む指標はすべて定義があり、年と出典の URL が取り込みの設定と合う', () => {
  for (const group of Object.values(GROUPS)) {
    for (const key of group.metrics) {
      const config = loadMetricConfig(key, ROOT);
      assert.equal(config.years.to, Number(group.year), key);
      assert.ok(Object.values(group.files).some((file) => file.url === config.source.config.provenance.url), `${key}: url`);
    }
  }
  assert.equal(new Set(METRIC_KEYS).size, METRIC_KEYS.length);
});

test('workflow から呼べて、PDF の読み取りも入る', () => {
  const text = fs.readFileSync(path.join(ROOT, '.github/workflows/external-metric-ingest.yml'), 'utf8');
  assert.match(text, /- prefecture-traits/);
  assert.match(text, /prefecture-traits\) script=packages\/ops\/src\/open-data\/ingest-prefecture-traits\.mjs/);
  assert.match(text, /if: .*inputs\.ingest == 'prefecture-traits'/);
});
