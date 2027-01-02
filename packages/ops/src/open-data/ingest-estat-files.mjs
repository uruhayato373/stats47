#!/usr/bin/env node
/**
 * e-Stat に表計算ファイルでしか無い統計表から、県別の値を作る。
 * どの指標をどのファイルのどの列から読むかは台帳 data/estat/file-metrics/<政府統計コード>.json が持ち、ここには指標を書かない。
 *
 * 止まる条件: ファイルの SHA-256 が違う・シートや列が無い・列の見出しが台帳と違う・47 県の合計が全国の値と合わない (台帳が "sum" のとき)・
 * 指標定義の年と値の年が違う。1 件でも外れたら何も書かない。
 *
 * - mode "new": 値の全部をファイルから作る (指標定義の source.kind は external)
 * - mode "add-years": e-Stat の表から作って公開中の指標に、表に無い年を足す。公開中の年の行は変えない。
 *   指標定義の supplementalSources (kind: retained-published, ingest: estat-files) が、e-Stat の取り込みでその年を消さないようにしている
 *
 * 手元: node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --download <dir> [--stat 00450304 ...] [--metric <key> ...]
 *       node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --src-dir <dir> (--stage-dir <dir> | --write-local) [--out <報告>]
 * 書く先は手元の観測値の置き場だけ。R2 へは external-metric-ingest.yml が報告のキーだけを上げる。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { datasetDir } from '../../../../config/datasets.mjs';
import { PREFECTURES, PREFECTURE_COUNT } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { loadMetricConfig, shortPrefectureCounts } from './ingest-source-files.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';
import { crossColumn, gatheredColumn, groupedTables, labelledRow, panelValues, prefectureTables, readSheets, yearSeriesTable } from './lib/prefecture-file-table.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

const DOWNLOAD_CONCURRENCY = 4;
const DOWNLOAD_ATTEMPTS = 4;
const NAME_BY_CODE = new Map(PREFECTURES.map((p) => [p.prefCode, p.prefName]));
const url = (id, kind = 0) => `https://www.e-stat.go.jp/stat-search/file-download?fileKind=${kind}&statInfId=${id}`;
/** 浮動小数の誤差だけを落とす (12 桁の有効数字を残す) */
const clean = (value) => Number(value.toPrecision(12));

export function loadLedgers({ root = ROOT, stats, metrics } = {}) {
  const dir = path.join(root, datasetDir('estat.file-metrics'));
  const ledgers = fs.readdirSync(dir).filter((f) => /^\d{8}\.json$/.test(f)).sort().map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .filter((l) => !stats || stats.includes(l.statCode))
    .map((l) => ({ ...l, metrics: l.metrics.filter((m) => !metrics || metrics.includes(m.key)) }))
    .filter((l) => l.metrics.length > 0);
  for (const key of metrics ?? []) assert.ok(ledgers.some((l) => l.metrics.some((m) => m.key === key)), `unknown metric ${key}`);
  return ledgers;
}

/** 台帳の prefectureSets (1 県 1 枚の表の組) を point.set の名前で引く */
function setOf(ledger, point) {
  const set = ledger.prefectureSets?.[point.set];
  assert.ok(set, `${ledger.statCode}: prefecture set ${point.set} is not declared`);
  return set;
}

const filesOf = (ledger, metric) => [
  ...(metric.points ?? []).flatMap((p) => (p.set ? Object.values(setOf(ledger, p).files) : [p.file, ...(p.combine ?? []).map((c) => c.file)])),
  ...Object.values(metric.series?.files ?? {}),
];

function neededFiles(ledgers) {
  const needed = new Map();
  for (const ledger of ledgers) {
    for (const id of new Set(ledger.metrics.flatMap((m) => filesOf(ledger, m)))) {
      const file = ledger.files[id];
      assert.ok(file, `${ledger.statCode}: file ${id} is not declared`);
      needed.set(id, file);
    }
  }
  return needed;
}

/** e-Stat は長い取得の途中で接続を切ることがある。通信の失敗と 5xx・429 だけ間を空けてやり直す */
async function fetchFile(target) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(target, { signal: AbortSignal.timeout(300000) });
      if (response.ok) return Buffer.from(await response.arrayBuffer());
      assert.ok(response.status >= 500 || response.status === 429, `HTTP ${response.status} ${target}`);
      if (attempt === DOWNLOAD_ATTEMPTS) throw new Error(`HTTP ${response.status} ${target}`);
    } catch (error) {
      if (error instanceof assert.AssertionError || attempt === DOWNLOAD_ATTEMPTS) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 5000));
  }
}

export async function download(dir, ledgers) {
  fs.mkdirSync(dir, { recursive: true });
  const queue = [...neededFiles(ledgers)];
  const total = queue.length;
  await Promise.all(Array.from({ length: DOWNLOAD_CONCURRENCY }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [id, file] = next;
      const destination = path.join(dir, id);
      if (fs.existsSync(destination) && sha256(fs.readFileSync(destination)) === file.sha256) continue;
      const buffer = await fetchFile(url(id, file.kind));
      assert.equal(sha256(buffer), file.sha256, `${id}: SHA-256 mismatch (the published file changed)`);
      fs.writeFileSync(destination, buffer);
    }
  }));
  return total;
}

/** 記号のセル。「-」は該当が無いことを表すので、台帳が "zero" と書いた指標だけ 0 にする。「…」「x」などは値なしのまま */
const DASH = /^[-‐−–—ー]+$/;
const toValue = (value, dash) => {
  if (typeof value === 'number') return value;
  return dash === 'zero' && typeof value === 'string' && DASH.test(value) ? 0 : null;
};

/** 県の列が左右に繰り返す表の 1 年分。原表の全国の値は台帳の total に書き写してあり、県の合計と照らす */
function rowsFromPanels(metric, point, sheets) {
  const label = `${metric.key} ${point.year}`;
  const found = panelValues(sheets.find((s) => s.name === point.sheet)?.rows ?? [], point.panels);
  assert.ok(found, `${label}: panels missing in ${point.sheet}`);
  assert.equal(found.header, point.header, `${label}: header changed`);
  const sum = [...found.values.values()].reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - point.panels.total) <= (metric.tolerance ?? 0) + 1e-6 * point.panels.total, `${label}: prefectures sum to ${sum}, national is ${point.panels.total}`);
  return [...found.values].map(([code, value]) => ({ areaName: NAME_BY_CODE.get(code), yearCode: String(point.year), value: clean(value * factorOf(metric, point.year)) }));
}

const factorOf = (metric, year) => metric.scales?.find((s) => Number(year) <= s.through)?.factor ?? metric.scale ?? 1;

/** 台帳の指定に合う 1 列。group は品目ごとに県の行が続く表のその品目、gather は県がシートや行に分かれる表 */
function columnOf(point, label, { sheets, tables, grouped }) {
  if (point.gather) return gatheredColumn(sheets, point.gather, point.column);
  if (point.cross) return crossColumn(sheets.find((s) => s.name === point.sheet)?.rows ?? [], point.cross);
  const table = point.group === undefined ? tables(point.sheet).find((t) => t.block === (point.block ?? 0)) : grouped(point.sheet).find((t) => t.group === point.group);
  assert.ok(table, `${label}: table ${point.sheet} ${point.group ?? `#${point.block ?? 0}`} missing`);
  return table.columns.find((c) => c.column === point.column);
}

/** 台帳の 1 列ぶんの県 → 値 (記号は null) */
function columnValues(metric, point, label, source) {
  const column = columnOf(point, label, source);
  assert.ok(column, `${label}: column ${point.cross ? JSON.stringify(point.cross) : point.column} missing`);
  assert.equal(column.header, point.header, `${label}: header changed`);
  const values = new Map([...column.values].map(([code, raw]) => [code, toValue(raw, metric.dash)]));
  if (metric.national === 'sum') {
    const sum = [...values.values()].reduce((total, v) => total + (v ?? 0), 0);
    assert.equal(typeof column.national, 'number', `${label}: national value missing`);
    assert.ok(Math.abs(sum - column.national) <= (metric.tolerance ?? 0) + 1e-6 * Math.abs(column.national), `${label}: prefectures sum to ${sum}, national is ${column.national}`);
  }
  return values;
}

/** 足す列・割る列を順に当てる。どちらかが値なしの県と、0 で割る県は値なし */
function combine(values, op, other) {
  return new Map([...values].map(([code, v]) => {
    const w = other.get(code) ?? null;
    if (v === null || w === null || (op === 'divide' && w === 0)) return [code, null];
    return [code, op === 'add' ? v + w : v / w];
  }));
}

/** 1 年 1 列の指標。戻り値は { areaName, yearCode, value } の行。columns は台帳の列の指定 (point と combine の各段) → 読んだ値 */
function rowsFromPoint(metric, point, columns) {
  let values = columns.get(point);
  for (const step of point.combine ?? []) values = combine(values, step.op, columns.get(step));
  return [...values].filter(([, v]) => v !== null && !(metric.zero === 'missing' && v === 0))
    .map(([code, value]) => ({ areaName: NAME_BY_CODE.get(code), yearCode: String(point.year), value: clean(value * factorOf(metric, point.year)) }));
}

function rowsFromSeries(metric, seriesTables) {
  const { files, column, header, from, to, exclude = [] } = metric.series;
  return Object.entries(files).flatMap(([code, id]) => {
    const table = seriesTables.get(id);
    assert.ok(table, `${metric.key}: ${id} has no year series`);
    assert.equal(table.prefecture, code, `${metric.key}: ${id} is not ${NAME_BY_CODE.get(code)}`);
    const found = table.columns.find((c) => c.column === column);
    assert.equal(found?.header, header, `${metric.key} ${id}: header changed`);
    return [...found.values].filter(([year]) => Number(year) >= from && Number(year) <= to && !exclude.includes(Number(year)))
      .map(([year, raw]) => [year, toValue(raw, metric.dash)]).filter(([, v]) => v !== null)
      .map(([year, value]) => ({ areaName: NAME_BY_CODE.get(code), yearCode: year, value: clean(value * factorOf(metric, year)) }));
  });
}

/** 1 県 1 枚の表の組から、行の名前で 1 県ぶんの値を読む。全国の行が無いので合計は照らせない */
function rowFromSet(metric, point, set, id, sheets) {
  const label = `${metric.key} ${point.year} ${id}`;
  const [code] = Object.entries(set.files).find(([, file]) => file === id);
  const found = labelledRow(sheets, { ...set, areaCode: code, label: point.label, column: point.column });
  assert.ok(found, `${label}: row ${point.label} missing`);
  assert.equal(found.header, point.header, `${label}: header changed`);
  const value = toValue(found.value, metric.dash);
  return value === null ? [] : [{ areaName: NAME_BY_CODE.get(code), yearCode: String(point.year), value: clean(value * factorOf(metric, point.year)) }];
}

/** 台帳の指標ごとの行を作る。read は statInfId を受けてファイルの中身を返す */
export async function buildRows(ledgers, read) {
  const wanted = new Map();
  const ledgerOf = new Map(ledgers.flatMap((l) => l.metrics.map((m) => [m, l])));
  for (const [metric, ledger] of ledgerOf) for (const id of new Set(filesOf(ledger, metric))) wanted.set(id, [...(wanted.get(id) ?? []), metric]);
  const built = new Map(ledgers.flatMap((l) => l.metrics).map((m) => [m.key, []]));
  const seriesTables = new Map();
  const columns = new Map();
  for (const [id, metrics] of wanted) {
    const sheets = await readSheets(read(id));
    if (metrics.some((m) => m.series)) seriesTables.set(id, yearSeriesTable(sheets[0].rows));
    const rowsOf = (name) => sheets.find((s) => s.name === name)?.rows ?? [];
    const cached = (parse) => { const done = new Map(); return (name) => done.get(name) ?? done.set(name, parse(rowsOf(name))).get(name); };
    const source = { sheets, tables: cached(prefectureTables), grouped: cached(groupedTables) };
    for (const metric of metrics) for (const point of metric.points ?? []) {
      const label = `${metric.key} ${point.year}`;
      if (point.panels) { if (point.file === id) built.get(metric.key).push(...rowsFromPanels(metric, point, sheets)); continue; }
      if (point.set) {
        const set = setOf(ledgerOf.get(metric), point);
        if (Object.values(set.files).includes(id)) built.get(metric.key).push(...rowFromSet(metric, point, set, id, sheets));
        continue;
      }
      for (const ref of [point, ...(point.combine ?? [])]) if (ref.file === id) columns.set(ref, columnValues(metric, ref, label, source));
    }
  }
  for (const metric of ledgers.flatMap((l) => l.metrics)) for (const point of metric.points ?? []) if (!point.panels && !point.set) built.get(metric.key).push(...rowsFromPoint(metric, point, columns));
  for (const metric of ledgers.flatMap((l) => l.metrics)) if (metric.series) built.get(metric.key).push(...rowsFromSeries(metric, seriesTables));
  return built;
}

const yearsOf = (rows) => [...new Set(rows.map((r) => Number(r.yearCode)))].sort((a, b) => a - b);

/** 値の年が指標定義の年と一致し、0 でない県が 1 つ以上あること (値のある県の少なさは外す理由にしない) */
export function assertMetric(metric, config, rows) {
  const years = yearsOf(rows);
  if (metric.mode === 'add-years') {
    const declared = (config.supplementalSources ?? []).filter((s) => s.source.kind === 'retained-published' && s.source.ingest === 'estat-files').flatMap((s) => s.years);
    assert.deepEqual(years, [...declared].sort((a, b) => a - b), `${metric.key}: supplementalSources years`);
  } else {
    assert.equal(config.source.kind, 'external', `${metric.key}: source`);
    const expected = config.years.years ?? null;
    if (expected) assert.deepEqual(years, [...expected].sort((a, b) => a - b), `${metric.key}: years`);
    else assert.deepEqual([years[0], years.at(-1)], [config.years.from, config.years.to], `${metric.key}: years`);
  }
  for (const year of years) {
    const values = rows.filter((r) => Number(r.yearCode) === year);
    assert.equal(new Set(values.map((r) => r.areaName)).size, values.length, `${metric.key} ${year}: duplicate prefecture`);
    assert.ok(values.filter((r) => r.value !== 0).length >= 1, `${metric.key} ${year}: every prefecture is zero`);
  }
}

async function publishedRows(key) {
  const response = await fetch(`${R2_PUBLIC_ORIGIN}/${statsR2Key(key, 'prefecture')}`, { signal: AbortSignal.timeout(60000) });
  assert.ok(response.ok, `${key}: published values HTTP ${response.status}`);
  return parseStatsValuesPayload(await response.json()).rows;
}

export async function ingest({ ledgers, srcDir, root = ROOT, writeLocal = false, stageDir, out, loadConfig = loadMetricConfig, published = publishedRows }) {
  assert.ok(writeLocal || stageDir, 'pass --write-local or --stage-dir');
  const files = neededFiles(ledgers);
  const read = (id) => {
    const buffer = fs.readFileSync(path.join(srcDir, id));
    assert.equal(sha256(buffer), files.get(id).sha256, `${id}: SHA-256 mismatch`);
    return buffer;
  };
  const rowsByKey = await buildRows(ledgers, read);
  const metrics = ledgers.flatMap((l) => l.metrics);
  const ready = [];
  // 同じ指標が 2 つの調査の台帳にあるとき、行は buildRows が 1 つに合わせている。書くのは 1 回だけにする
  const queued = new Set();
  for (const metric of metrics) {
    const config = loadConfig(metric.key, root);
    const rows = rowsByKey.get(metric.key);
    assertMetric(metric, config, rows);
    if (queued.has(metric.key)) continue;
    queued.add(metric.key);
    if (metric.mode !== 'add-years') { ready.push({ metric, config, rows }); continue; }
    const added = new Set(rows.map((r) => r.yearCode));
    const kept = (await published(metric.key)).filter((r) => r.value !== null && !added.has(r.yearCode));
    assert.ok(kept.length > 0, `${metric.key}: no published rows`);
    ready.push({ metric, config, rows: [...kept.map(({ areaName, yearCode, value }) => ({ areaName, yearCode, value })), ...rows] });
  }
  // 全指標の検査が通ってから書く
  const outDir = stageDir ? path.resolve(stageDir) : path.join(root, '.local/r2/app/stats');
  const written = ready.map(({ metric, config, rows }) => {
    const { outPath } = writeStatsValues({ metricKey: metric.key, unit: config.unit, rows, yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir,
      expectedAreas: new Set(rows.map((r) => r.areaName)).size });
    const content = fs.readFileSync(outPath);
    const short = shortPrefectureCounts(rows);
    return { key: statsR2Key(metric.key, 'prefecture'), sha256: sha256(content), path: outPath, rows: rows.length,
      ...(Object.keys(short).length > 0 && { prefectureCountsByYear: short }) };
  });
  const report = { status: 'PASS', generatedAt: new Date().toISOString(), localStaged: Boolean(writeLocal), metrics: written.length,
    sourceFiles: files.size, prefectureCount: PREFECTURE_COUNT, files: written };
  if (out) writeJson(path.resolve(root, out), report);
  return report;
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    stat: { type: 'string', multiple: true }, metric: { type: 'string', multiple: true }, download: { type: 'string' }, 'src-dir': { type: 'string' },
    'write-local': { type: 'boolean', default: false }, 'stage-dir': { type: 'string' }, out: { type: 'string' },
  } });
  const ledgers = loadLedgers({ stats: options.stat, metrics: options.metric });
  if (options.download) {
    console.log(JSON.stringify({ status: 'PASS', files: await download(path.resolve(options.download), ledgers) }));
    return;
  }
  assert.ok(options['src-dir'], '--src-dir <dir> is required (get it with --download <dir>)');
  const report = await ingest({ ledgers, srcDir: path.resolve(options['src-dir']), writeLocal: options['write-local'], stageDir: options['stage-dir'], out: options.out });
  console.log(JSON.stringify({ status: report.status, metrics: report.metrics, sourceFiles: report.sourceFiles }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
