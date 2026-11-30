#!/usr/bin/env node
/**
 * 全国学力・学習状況調査 (国立教育政策研究所) の都道府県 (公立) の平均正答率から、5 指標の 2022〜2025 年度の系列を作る。
 * - 教科の 4 指標 (小学校 国語・算数、中学校 国語・数学) と、4 教科の単純平均 academic-achievement-test-average-rate。
 * - 2022〜2024 年度は「実施概況 全国－都道府県（公立）」の PDF (lib/parse-nier-achievement.mjs)。pdftotext (poppler) が要る。
 * - 2025 年度は全国の PDF に県別の表が無いので、県ごとの xlsx 94 本の「全体」行を読む。
 * - 原本は取得のたびに SHA-256 を照合する (PDF はこのファイルの固定値、xlsx は原本の写しの台帳 open-data.snapshots)。
 * - 2025 年度は公開中の値と全県で一致しなければ書かない。
 *
 * 年度ごとに出題が違うので、年度をまたいだ正答率の水準は単純に比べられない (順位とその年の全国との差で読む)。
 *
 * 使い方: node --import tsx packages/ops/src/open-data/ingest-national-assessment.mjs [--write-local] [--cache <dir>] --out <report>
 * CI は external-metric-ingest.yml (ingest: national-assessment)。このスクリプトは R2 を読むだけ。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { ROOT, assertSha, sha256, writeJson } from './lib/contracts.mjs';
import { loadSnapshot } from './lib/archive.mjs';
import { parseNierAchievement, pdfToText } from './lib/parse-nier-achievement.mjs';

const { readXlsxSheet } = requireTs('../../../data-configs/scripts/lib/read-xlsx-sheet.ts', import.meta.url);
const { to2DigitPrefCode } = requireTs('../../../area/src/utils/area-code.ts', import.meta.url);
const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

/** 教科 (学校種 + 教科名) と指標。平均の指標は 4 教科すべての単純平均。 */
export const SUBJECTS = [
  { id: 'elementary-japanese', school: 'elementary', subject: '国語', metricKey: 'national-assessment-elementary-japanese-correct-rate' },
  { id: 'elementary-mathematics', school: 'elementary', subject: '算数', metricKey: 'national-assessment-elementary-mathematics-correct-rate' },
  { id: 'junior-high-japanese', school: 'junior-high', subject: '国語', metricKey: 'national-assessment-junior-high-japanese-correct-rate' },
  { id: 'junior-high-mathematics', school: 'junior-high', subject: '数学', metricKey: 'national-assessment-junior-high-mathematics-correct-rate' },
];
export const AVERAGE_KEY = 'academic-achievement-test-average-rate';
export const METRIC_KEYS = [...SUBJECTS.map((s) => s.metricKey), AVERAGE_KEY];
const PUBLISHED_YEAR = '2025';

/** 年度ごとの全国の PDF と SHA-256 (2026-11-30 取得)。 */
export const NATIONAL_PDFS = [
  { year: 2022, school: 'elementary', url: 'https://www.nier.go.jp/22chousakekkahoukoku/factsheet/22p_101.pdf', sha256: '403cf48f894ebb93709ab055e722bded85831ed381cd697113072a94b43e1c73' },
  { year: 2022, school: 'junior-high', url: 'https://www.nier.go.jp/22chousakekkahoukoku/factsheet/22m_101.pdf', sha256: 'cafc8a4c10952f9c54afd1f7c7465034e4efc138b6eb9fae6a12bcda35c7a0a9' },
  { year: 2023, school: 'elementary', url: 'https://www.nier.go.jp/23chousakekkahoukoku/factsheet/23p_101.pdf', sha256: 'fccf2305cbe38c1c5399e49a2ce1da2245d93bf945711388acd09ec66cb25e02' },
  { year: 2023, school: 'junior-high', url: 'https://www.nier.go.jp/23chousakekkahoukoku/factsheet/23m_101.pdf', sha256: '2d513add33f3a228a2ab741c8ab45d4901fb0a49c2c76de3d517ce1343e6130a' },
  { year: 2024, school: 'elementary', url: 'https://www.nier.go.jp/24chousakekkahoukoku/factsheet/24P_101.pdf', sha256: 'e88cbac91fe6e52acaaf8e79e74be76570909e5107339f1fe71c54a1cfc2b200' },
  { year: 2024, school: 'junior-high', url: 'https://www.nier.go.jp/24chousakekkahoukoku/factsheet/24m_101.pdf', sha256: '0b8c5ad85fa5248b98b79773bd66a6f7bde1cdd9a1d853b0545cc47d9620d6d5' },
];

const XLSX_NAME = /\/factsheet\/(\d{2})_[a-z]+\/\d{2}([pm])_25qs?\.xlsx$/;
const SHEETS = { p: ['国語', '算数'], m: ['国語', '数学'] };
const compact = (value) => String(value ?? '').replace(/[\s　]/g, '');
const columnIndex = (column) => [...column].reduce((n, ch) => n * 26 + (ch.charCodeAt(0) - 64), 0);

/** 県の xlsx の「全体」行の (県の平均正答率, 全国の平均正答率)。並びは 対象問題数 → 県 → 全国。 */
export function overallRates(rows) {
  for (const cells of rows.values()) {
    const ordered = [...cells].sort((a, b) => columnIndex(a[0]) - columnIndex(b[0]));
    const at = ordered.findIndex(([, v]) => compact(v) === '全体');
    if (at < 0) continue;
    const numbers = ordered.slice(at + 1).map(([, v]) => Number(v)).filter(Number.isFinite);
    assert.ok(numbers.length >= 3, `「全体」行の数値が足りません: ${ordered.map(([, v]) => v).join(' | ')}`);
    return { prefecture: numbers[1], national: numbers[2] };
  }
  throw new Error('「全体」行が見つかりません');
}

/**
 * 年度・教科ごとの県の値から、5 指標の行を作る。4 年度 × 4 教科 × 47 県がそろわなければ落とす。
 * @param {Map<string, number>} observations キー `${year}:${subjectId}:${areaCode}`
 * @param {number[]} years
 */
export function buildAssessmentRows(observations, years) {
  const result = Object.fromEntries(METRIC_KEYS.map((key) => [key, []]));
  for (const year of years) {
    for (const { prefCode: areaCode, prefName: areaName } of PREFECTURES) {
      const values = SUBJECTS.map(({ id, metricKey }) => {
        const value = observations.get(`${year}:${id}:${areaCode}`);
        assert.ok(Number.isFinite(value) && value >= 0 && value <= 100, `${year} ${id} ${areaName}: ${value}`);
        result[metricKey].push({ areaCode, areaName, yearCode: String(year), value });
        return value;
      });
      const mean = Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 100) / 100;
      result[AVERAGE_KEY].push({ areaCode, areaName, yearCode: String(year), value: mean });
    }
  }
  return result;
}

/** 公開中の 2025 年度の値を 1 つも変えないことを確かめる。比べた行数を返す。 */
export function assertMatchesPublished(metricKey, rows, published) {
  assert.equal(published?.metricKey, metricKey, 'published metricKey mismatch');
  const next = new Map(rows.map((r) => [`${r.yearCode}:${r.areaCode}`, r.value]));
  const compared = published.rows.filter((r) => r.yearCode === PUBLISHED_YEAR);
  assert.equal(compared.length, PREFECTURES.length, `${metricKey}: published ${PUBLISHED_YEAR} rows ${compared.length}`);
  const differences = compared.filter((r) => next.get(`${r.yearCode}:${r.areaCode}`) !== r.value);
  assert.equal(differences.length, 0, `${metricKey}: ${differences.length} published values differ: ${differences.slice(0, 5)
    .map((r) => `${r.areaName} published=${r.value} source=${next.get(`${r.yearCode}:${r.areaCode}`)}`).join(' / ')}`);
  return compared.length;
}

async function download(url, cache) {
  const local = path.join(cache, url.replace(/^https:\/\/www\.nier\.go\.jp\//, '').replaceAll('/', '_'));
  if (fs.existsSync(local)) return { local, body: fs.readFileSync(local) };
  const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
  assert.ok(response.ok, `HTTP ${response.status} ${url}`);
  const body = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(local, body);
  return { local, body };
}

/** 原本を取得して SHA-256 を照合し、年度・教科・県の値の表を作る。 */
export async function readObservations({ cache, root = ROOT }) {
  const observations = new Map();
  const years = new Set();
  const codeByName = new Map(PREFECTURES.map((p) => [p.prefName, p.prefCode]));
  for (const source of NATIONAL_PDFS) {
    const { local, body } = await download(source.url, cache);
    assertSha(body, source.sha256);
    const parsed = parseNierAchievement(pdfToText(local));
    assert.equal(parsed.fiscalYear, source.year, `${source.url}: year`);
    assert.equal(parsed.schoolLevel, source.school, `${source.url}: school`);
    years.add(source.year);
    for (const { id, subject } of SUBJECTS.filter((s) => s.school === source.school)) {
      for (const p of parsed.prefectures) observations.set(`${source.year}:${id}:${codeByName.get(p.prefName)}`, p.rates[subject]);
    }
  }

  const snapshot = loadSnapshot(root, 'nier-gakuryoku-achievement').versions.find((v) => v.version === PUBLISHED_YEAR);
  assert.ok(snapshot, 'nier-gakuryoku-achievement 2025 snapshot missing');
  const files = snapshot.files.filter((f) => XLSX_NAME.test(f.url));
  assert.equal(files.length, PREFECTURES.length * 2, `xlsx files in snapshot: ${files.length}`);
  const national = new Map();
  for (const file of files) {
    const [, prefecture, school] = XLSX_NAME.exec(file.url);
    const { body } = await download(file.url, cache);
    assertSha(body, file.sha256);
    for (const sheet of SHEETS[school]) {
      const rates = overallRates(await readXlsxSheet(body, sheet));
      const subject = SUBJECTS.find((s) => s.school === (school === 'p' ? 'elementary' : 'junior-high') && s.subject === sheet);
      observations.set(`${PUBLISHED_YEAR}:${subject.id}:${PREFECTURES.find((p) => to2DigitPrefCode(p.prefCode) === prefecture).prefCode}`, rates.prefecture);
      national.set(subject.id, (national.get(subject.id) ?? new Set()).add(rates.national));
    }
  }
  // 全国 (公立) の値はどの県のファイルでも同じ
  for (const [id, values] of national) assert.equal(values.size, 1, `${id}: 全国の値がファイル間で違う ${[...values]}`);
  years.add(Number(PUBLISHED_YEAR));
  return { observations, years: [...years].sort() };
}

export async function ingestNationalAssessment({ configs, cache, writeLocal = false, out, root = ROOT,
  readPublic = async (key) => {
    const response = await fetch(`${process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN}/${key}`, { signal: AbortSignal.timeout(60000) });
    assert.ok(response.ok, `Public values HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }, now = () => new Date().toISOString() }) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'national-assessment-'));
  try {
    const sourceCache = cache ? path.resolve(root, cache) : path.join(scratch, 'source');
    fs.mkdirSync(sourceCache, { recursive: true });
    const { observations, years } = await readObservations({ cache: sourceCache, root });
    const rows = buildAssessmentRows(observations, years);
    const files = [];
    const contents = [];
    let comparedRows = 0;
    for (const config of configs) {
      assert.deepEqual(config.years, { from: years[0], to: years.at(-1) }, `${config.key}: config.years`);
      assert.equal(config.yearFormat, 'fiscal');
      assert.equal(config.unit, '％');
      const key = statsR2Key(config.key, 'prefecture');
      comparedRows += assertMatchesPublished(config.key, rows[config.key], parseStatsValuesPayload(JSON.parse(String(await readPublic(key)))));
      const { outPath } = writeStatsValues({ metricKey: config.key, unit: config.unit, rows: rows[config.key],
        yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir: path.join(scratch, 'stats') });
      const payload = parseStatsValuesPayload(JSON.parse(fs.readFileSync(outPath, 'utf8')));
      contents.push({ key, payload });
    }
    // 全指標の検査が通ってから書く
    for (const { key, payload } of contents) {
      const target = writeLocal ? path.join(root, '.local/r2', key) : path.join(scratch, key);
      writeJson(target, payload);
      files.push({ key, sha256: sha256(fs.readFileSync(target)) });
    }
    const report = { status: 'PASS', generatedAt: now(), localStaged: writeLocal, metrics: files.length,
      rows: contents.reduce((n, c) => n + c.payload.rows.length, 0), years: years.map(String),
      publishedComparison: { comparedRows, differences: 0 }, files };
    if (out) writeJson(path.resolve(root, out), report);
    return report;
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    'write-local': { type: 'boolean', default: false }, cache: { type: 'string' }, out: { type: 'string' },
  } });
  const { METRICS_REGISTRY } = requireTs('../../../data-configs/src/registry.ts', import.meta.url);
  const report = await ingestNationalAssessment({ configs: METRIC_KEYS.map((key) => METRICS_REGISTRY[key]),
    cache: options.cache, writeLocal: options['write-local'], out: options.out });
  console.log(JSON.stringify({ status: report.status, metrics: report.metrics, rows: report.rows, years: report.years,
    comparedRows: report.publishedComparison.comparedRows, localStaged: report.localStaged }));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
