#!/usr/bin/env node
/**
 * こども家庭庁「放課後児童クラブの実施状況」(令和 5〜7 年の PDF) から、登録児童数と待機児童数の values.json を作る。
 * 2022 年の値は令和 5 年の報告書の「令和 4 年」列を使う。前後の報告書で重なる年は、両方の値が一致することを確かめる。
 *   node --import tsx packages/ops/src/open-data/ingest-after-school-clubs.mjs [--pdf-dir <dir>] [--write-local] [--out <report.json>]
 * --pdf-dir を省くと原典から取得する。どちらも SOURCES の SHA-256 と照合し、違えば何も書かない。
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { PREFECTURES, PREFECTURE_COUNT } from '../../../area/mirror/prefectures.cjs';
import { parseAfterSchoolClubs, pdfToText } from './lib/parse-after-school-clubs.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const METRICS = { 'after-school-club-registered-children': 'registered', 'after-school-club-waiting-children': 'waiting' };
const URL_BASE = 'https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/69799c33-85cb-44f6-8c70-08ed3a292ab5/';
/** national は報告書の総合計 (登録児童数・待機児童数) */
export const SOURCES = {
  2023: { path: 'dcb39315/20230401_policies_kosodateshien_houkago-jidou_30.pdf', sha256: 'dbb4d7be60f4c6523fcca01bb540779d63ba4b5b7f6c9fb076d8fd7938b1fe8f', national: [1457384, 16276] },
  2024: { path: '3a1c440d/20250127_policies_kosodateshien_houkago-jidou_57.pdf', sha256: '2e211b0a439a6d884fa3da405002e1c9c742c5ccd98064a4b838f8bbc179588d', national: [1519952, 17686] },
  2025: { path: 'c253a682/20251222_policies_kosodateshien_houkago-jidou_80.pdf', sha256: '214ec28e10c7325984cd5e11ab6f83024031330a98c1a4f903051df9b531b0ae', national: [1570645, 16330] },
};

/** 市名から県名を引く (cityName は「北海道 札幌市」の形)。同じ名前の市が 2 県にあるときは決めない (対象の指定都市・中核市には無い) */
export function cityResolver(cities) {
  const prefsByCity = new Map();
  for (const { cityName } of cities) {
    const [prefName, city] = cityName.split(' ');
    prefsByCity.set(city, new Set([...(prefsByCity.get(city) ?? []), prefName]));
  }
  return (name) => (prefsByCity.get(name)?.size === 1 ? [...prefsByCity.get(name)][0] : undefined);
}

/** 報告書ごとの解析結果 [{year, result}] から、系列 ('registered' | 'waiting') の行を作る */
export function buildRows(parsedByYear, series) {
  const values = new Map();
  for (const { year, result } of parsedByYear) {
    assert.deepEqual([result.registered.national.current, result.waiting.national.current], SOURCES[year].national, `${year}: 総合計が公表値と違う`);
    for (const [prefName, v] of result[series].prefs) for (const [y, value] of [[year - 1, v.previous], [year, v.current]]) {
      const key = `${y}:${prefName}`;
      assert.ok(!values.has(key) || values.get(key) === value, `${key}: 前後の報告書で値が違う (${values.get(key)} / ${value})`);
      values.set(key, value);
    }
  }
  const years = [...new Set([...values.keys()].map((k) => k.split(':')[0]))].sort();
  return years.flatMap((year) => {
    const rows = PREFECTURES.map((p) => ({ areaCode: p.prefCode, areaName: p.prefName, yearCode: year, yearName: `${year}年`, value: values.get(`${year}:${p.prefName}`), unit: '人' }));
    for (const r of rows) r.rank = 1 + rows.filter((o) => o.value > r.value).length;
    return rows;
  });
}

async function loadPdf(year, dir) {
  const spec = SOURCES[year];
  const file = path.join(dir, `${year}.pdf`);
  if (!fs.existsSync(file)) {
    const res = await fetch(URL_BASE + spec.path);
    assert.ok(res.ok, `${year}: HTTP ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'), spec.sha256, `${year}: SHA-256 が違う (原典が更新されたか)`);
  return pdfToText(file);
}

async function main() {
  const { values: o } = parseArgs({ options: { 'pdf-dir': { type: 'string' }, 'write-local': { type: 'boolean', default: false }, out: { type: 'string' } } });
  const { CITIES } = require('../../../area/src/data/index.ts');
  const { parseStatsValuesPayload } = require('../../../stats-r2/src/schemas.ts');
  const { buildRecipe } = require('../../../data-configs/src/recipe.ts');
  const { METRICS_REGISTRY } = require('../../../data-configs/src/registry.ts');
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'after-school-clubs-'));
  try {
    const parsed = [];
    for (const year of Object.keys(SOURCES).map(Number)) parsed.push({ year, result: parseAfterSchoolClubs(await loadPdf(year, o['pdf-dir'] ?? scratch), cityResolver(CITIES)) });
    const files = [];
    for (const [metricKey, series] of Object.entries(METRICS)) {
      const rows = buildRows(parsed, series);
      const payload = parseStatsValuesPayload({ metricKey, entityKind: 'prefecture', rows, meta: { generatedAt: new Date().toISOString(), rowCount: rows.length, areaCount: PREFECTURE_COUNT, yearRange: [rows[0].yearCode, rows.at(-1).yearCode], recipe: buildRecipe(METRICS_REGISTRY[metricKey]) } });
      const key = statsR2Key(metricKey, 'prefecture');
      const content = JSON.stringify(payload);
      if (o['write-local']) {
        const dest = path.join(ROOT, '.local/r2', key);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, content);
      }
      files.push({ key, sha256: createHash('sha256').update(content).digest('hex') });
    }
    const report = { status: 'PASS', generatedAt: new Date().toISOString(), localStaged: o['write-local'], metrics: files.length, files };
    if (o.out) { const dest = path.resolve(ROOT, o.out); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, JSON.stringify(report, null, 2)); }
    console.log(JSON.stringify({ status: report.status, localStaged: report.localStaged, keys: files.map((f) => f.key) }));
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
