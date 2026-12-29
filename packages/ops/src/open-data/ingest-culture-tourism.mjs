#!/usr/bin/env node
/**
 * 文化庁の文化財件数 (Excel 5 本)・環境省の温泉利用状況 (PDF)・文化庁の宗教年鑑 (PDF) から、文化・観光の 16 指標の 47 県の値を作る。
 *
 * 原本は取得定義 (data/open-data/fetch/recipes.json) で集めて SHA-256 を台帳に記録した写しを復元して読む
 * (手元の写し .local/r2/open-data/raw、または非公開 R2)。表の読み方と検算は lib/parse-culture-tourism.mjs。
 * 温泉は年ごとのページの検算 (県の和 = 年度計) と、翌年のページにある前年度の年度計との一致で、通った年度・項目だけを出す。
 *
 * 手元: node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --local-source [--metric <key>] [--write-local] [--out <report>]
 * CI:   非公開 R2 の原本を読む (--local-source を付けない)。このスクリプトは R2 を読むだけで、書くのは手元の .local/r2 だけ。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { loadSnapshot, localKey, verifyEntry } from './lib/archive.mjs';
import { ROOT, assertPublishable, loadCatalog, sha256, writeJson } from './lib/contracts.mjs';
import { restoreEntry } from './lib/restore.mjs';
import { onsenConsistentItems, assertOnsenPage, pdfPageCount, pdfText, parseBunkaCounts, parseOnsenPage, parseShukyoNenkan } from './lib/parse-culture-tourism.mjs';
import { privateReadStore } from './ingest-metric.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

const BUNKA = 'bunka-cultural-property-counts-by-prefecture';
const ONSEN = 'env-onsen-usage-by-prefecture';
const SHUKYO = 'bunka-shukyo-nenkan-by-prefecture';

/** 指標 → 取り込み元。onsenItem は parseOnsenPage の項目名。 */
export const METRICS = {
  'national-treasure-count': { datasetId: BUNKA },
  'important-cultural-property-count': { datasetId: BUNKA },
  'registered-tangible-cultural-property-building-count': { datasetId: BUNKA },
  'traditional-building-preservation-district-count': { datasetId: BUNKA },
  'historic-site-scenic-natural-monument-count': { datasetId: BUNKA },
  'historic-site-count': { datasetId: BUNKA },
  'place-of-scenic-beauty-count': { datasetId: BUNKA },
  'natural-monument-count': { datasetId: BUNKA },
  'important-intangible-folk-cultural-property-count': { datasetId: BUNKA },
  'onsen-spring-area-count': { datasetId: ONSEN, onsenItem: 'springAreas' },
  'onsen-source-count': { datasetId: ONSEN, onsenItem: 'sources' },
  'onsen-flow-rate': { datasetId: ONSEN, onsenItem: 'flow' },
  'onsen-annual-overnight-guest-count': { datasetId: ONSEN, onsenItem: 'guests' },
  'shrine-count': { datasetId: SHUKYO, shukyo: 'shrine' },
  'temple-count': { datasetId: SHUKYO, shukyo: 'temple' },
  'church-count': { datasetId: SHUKYO, shukyo: 'church' },
};
export const METRIC_KEYS = Object.keys(METRICS);

/**
 * 温泉で外す年度・項目 (検算か、翌年のページとの突き合わせが通らないもの)。実際に外れたものと一致しなければ書かない。
 * - 1998・1999 年度: 空のセルが多く、列の位置から県の値を決められない (湧出量の県の和が年度計と合わない)
 * - 2002 年度: 全項目が、2003 年度のページの前年度の行と合わない (宿泊の列が 2003 年度と同じ値で、2003 年度の前年度の行は別の値)
 * - 2013 年度の温泉地数・2012 年度の源泉総数: 翌年度のページの前年度の行と値が違う (後の公表で改訂された)
 */
export const ONSEN_EXCLUDED = {
  1998: ['springAreas', 'sources', 'flow', 'guests'],
  1999: ['springAreas', 'sources', 'flow', 'guests'],
  2002: ['springAreas', 'sources', 'flow', 'guests'],
  2012: ['sources'],
  2013: ['springAreas'],
};

const prefName = new Map(PREFECTURES.map((p) => [p.prefCode, p.prefName]));
const rowsOf = (byCode, yearCode) => PREFECTURES.map((p) => {
  assert.ok(Number.isInteger(byCode[p.prefCode]), `${yearCode} ${p.prefName}: 値がない`);
  return { areaCode: p.prefCode, areaName: p.prefName, yearCode, value: byCode[p.prefCode] };
});

/** 取得定義の写し (SHA-256 照合済み) を scratch へ復元し、URL の末尾の名前 → 絶対パスを返す。 */
async function restoreDataset({ root, scratch, datasetId, version, localSource, store }) {
  const entry = loadSnapshot(root, datasetId).versions.find((e) => e.version === version);
  assert.ok(entry, `${datasetId} ${version}: snapshot がない`);
  if (localSource) await verifyEntry(root, entry);
  const manifestBody = localSource ? fs.readFileSync(localKey(root, entry.manifestKey)) : (await store.get(entry.manifestKey))?.body;
  assert.ok(manifestBody, `${datasetId}: manifest がない`);
  await restoreEntry({ entry, root: scratch, manifestBody, download: async (file, destination) => {
    if (localSource) fs.copyFileSync(localKey(root, file.key), destination);
    else {
      const object = await store.get(file.key);
      assert.ok(object, `原本がない: ${file.key}`);
      fs.writeFileSync(destination, object.body);
    }
  } });
  return Object.fromEntries(entry.files.map((f) => [decodeURIComponent(new URL(f.url).pathname.split('/').pop()), localKey(scratch, f.key)]));
}

/** 文化庁 Excel → 9 指標。年は表の日付の年 (2026-12-01 現在 → 2026)。 */
export async function buildBunka({ files, configs }) {
  const get = (n) => fs.readFileSync(files[`94472101_0${n}.xlsx`]);
  const parsed = await parseBunkaCounts({ 1: get(1), 2: get(2), 3: get(3), 4: get(4), 5: get(5) });
  const out = {};
  for (const [key, config] of Object.entries(configs)) {
    const byCode = parsed.metrics[key];
    assert.ok(byCode, `${key}: 抽出されていない`);
    assert.equal(parsed.date.slice(0, 4), String(config.years.to), `${key}: 表の日付 ${parsed.date} と years が違う`);
    assert.equal(config.years.from, config.years.to);
    out[key] = { rows: rowsOf(byCode, parsed.date.slice(0, 4)), check: parsed.checks[key], date: parsed.date };
  }
  return out;
}

/** 環境省 PDF (令和6年度 + 平成10〜令和5年度) → 4 指標の年度系列。 */
export function buildOnsen({ files, configs }) {
  const pages = [];
  const skipped = {};
  const sources = [[files['6-7_p_1.pdf'], [1]], [files['6-7_p_2.pdf'], null]];
  for (const [pdf, list] of sources) {
    const count = pdfPageCount(pdf);
    for (const page of list ?? Array.from({ length: count }, (_, i) => i + 1)) {
      let parsed;
      try { parsed = parseOnsenPage(pdfText(pdf, page)); } catch (error) { skipped[`${path.basename(pdf)}#${page}`] = `parse: ${error.message.split('\n')[0]}`; continue; }
      try { assertOnsenPage(parsed); pages.push(parsed); } catch (error) { skipped[parsed.fiscalYear] = `sum: ${error.message.split('\n')[0]}`; }
    }
  }
  assert.equal(new Set(pages.map((p) => p.fiscalYear)).size, pages.length, '年度が重複');
  const consistent = onsenConsistentItems(pages);
  const excluded = {};
  for (const [year, items] of Object.entries(skipped)) if (/^\d{4}$/.test(year)) excluded[year] = ['springAreas', 'sources', 'flow', 'guests'];
  for (const [year, ok] of consistent) {
    const bad = ['springAreas', 'sources', 'flow', 'guests'].filter((k) => !ok.has(k));
    if (bad.length) excluded[year] = [...new Set([...(excluded[year] ?? []), ...bad])];
  }
  // 解析で落ちたページ (年度が読めない) があれば、年度が分からないので止める
  const unreadable = Object.keys(skipped).filter((k) => !/^\d{4}$/.test(k));
  assert.deepEqual(unreadable, [], `読めないページ: ${JSON.stringify(skipped)}`);
  const normalized = Object.fromEntries(Object.entries(excluded).map(([y, v]) => [y, [...v].sort()]));
  assert.deepEqual(normalized, Object.fromEntries(Object.entries(ONSEN_EXCLUDED).map(([y, v]) => [y, [...v].sort()])),
    `外す年度・項目が想定と違う: 実際 ${JSON.stringify(normalized)}\n理由 ${JSON.stringify(skipped)}`);
  const out = {};
  for (const [key, config] of Object.entries(configs)) {
    const item = METRICS[key].onsenItem;
    const rows = [];
    const years = [];
    for (const page of [...pages].sort((a, b) => a.fiscalYear - b.fiscalYear)) {
      if (ONSEN_EXCLUDED[page.fiscalYear]?.includes(item)) continue;
      if (page.fiscalYear < config.years.from || page.fiscalYear > config.years.to) continue;
      years.push(page.fiscalYear);
      rows.push(...rowsOf(Object.fromEntries([...page.rows].map(([code, r]) => [code, r[item]])), String(page.fiscalYear)));
    }
    assert.equal(years[0], config.years.from, `${key}: 最初の年度 ${years[0]}`);
    assert.equal(years.at(-1), config.years.to, `${key}: 最後の年度 ${years.at(-1)}`);
    out[key] = { rows, years, check: { excluded: Object.entries(ONSEN_EXCLUDED).filter(([, v]) => v.includes(item)).map(([y]) => Number(y)) } };
  }
  return out;
}

/** 宗教年鑑 PDF (50〜51 ページ) → 3 指標。年は「令和6年12月31日現在」の 2024。 */
export function buildShukyo({ files, configs }) {
  const pdf = files['r07nenkan.pdf'];
  const parsed = parseShukyoNenkan({ tablePage: pdfText(pdf, 50, 'raw'), datePage: pdfText(pdf, 51, 'raw') });
  const out = {};
  for (const [key, config] of Object.entries(configs)) {
    assert.deepEqual(config.years, { from: 2024, to: 2024 });
    const kind = METRICS[key].shukyo;
    out[key] = { rows: rowsOf(parsed[kind], '2024'), check: { prefectureSum: parsed.national[kind], nationalTotal: parsed.national[kind] } };
  }
  return out;
}

const BUILDERS = { [BUNKA]: buildBunka, [ONSEN]: buildOnsen, [SHUKYO]: buildShukyo };

export async function ingestCultureTourism({ keys = METRIC_KEYS, root = ROOT, localSource = false, writeLocal = false, out, store, configs, now = () => new Date().toISOString() }) {
  assert.ok(keys.length && keys.every((k) => METRICS[k]), `--metric は ${METRIC_KEYS.join(' / ')} のどれか`);
  const catalog = loadCatalog(root);
  const generatedAt = now();
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'culture-tourism-'));
  try {
    const privateStore = localSource ? undefined : store ?? await privateReadStore();
    const files = [];
    const series = [];
    for (const datasetId of [...new Set(keys.map((k) => METRICS[k].datasetId))]) {
      const dataset = catalog.datasets.find((d) => d.id === datasetId);
      assert.ok(dataset, `${datasetId}: 台帳にない`);
      assertPublishable(dataset);
      const group = Object.fromEntries(keys.filter((k) => METRICS[k].datasetId === datasetId).map((k) => [k, configs[k]]));
      const versions = new Set(Object.values(group).map((c) => c.source.config.provenance.openData.version));
      assert.equal(versions.size, 1, `${datasetId}: 版が揃っていない`);
      for (const c of Object.values(group)) assert.equal(c.source.config.provenance.openData.datasetId, datasetId);
      const raw = await restoreDataset({ root, scratch, datasetId, version: [...versions][0], localSource, store: privateStore });
      const built = await BUILDERS[datasetId]({ files: raw, configs: group });
      for (const [key, result] of Object.entries(built)) {
        const config = configs[key];
        assert.equal(config.entities.length, 1);
        const { outPath } = writeStatsValues({ metricKey: key, unit: config.unit, rows: result.rows, yearFormat: config.yearFormat,
          recipe: buildRecipe(config), outDir: path.join(scratch, 'stats') });
        const content = fs.readFileSync(outPath);
        const payload = parseStatsValuesPayload(JSON.parse(String(content)));
        assert.equal(payload.meta.areaCount, 47);
        const r2key = statsR2Key(key, 'prefecture');
        if (writeLocal) writeJson(path.join(root, '.local/r2', r2key), JSON.parse(String(content)));
        files.push({ key: r2key, sha256: sha256(writeLocal ? fs.readFileSync(path.join(root, '.local/r2', r2key)) : content) });
        const years = [...new Set(result.rows.map((r) => r.yearCode))];
        const latest = result.rows.filter((r) => r.yearCode === years.at(-1));
        series.push({ metricKey: key, years: [years[0], years.at(-1)], yearCount: years.length, rows: result.rows.length,
          latestSum: latest.reduce((n, r) => n + r.value, 0), check: result.check });
      }
    }
    const report = { status: 'PASS', generatedAt, localStaged: writeLocal, metrics: series.length, files, series };
    if (out) writeJson(path.resolve(root, out), report);
    return report;
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    metric: { type: 'string' }, 'write-local': { type: 'boolean', default: false }, 'local-source': { type: 'boolean', default: false }, out: { type: 'string' },
  } });
  const { METRICS_REGISTRY } = requireTs('../../../data-configs/src/registry.ts', import.meta.url);
  const keys = options.metric ? [options.metric] : METRIC_KEYS;
  const report = await ingestCultureTourism({ keys, configs: METRICS_REGISTRY, localSource: options['local-source'], writeLocal: options['write-local'], out: options.out });
  console.log(JSON.stringify({ status: report.status, metrics: report.metrics, localStaged: report.localStaged,
    series: report.series.map((s) => ({ key: s.metricKey, years: s.years.join('-'), n: s.yearCount, latestSum: s.latestSum })) }, null, 1));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
