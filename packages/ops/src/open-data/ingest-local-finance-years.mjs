#!/usr/bin/env node
/**
 * サイトの財政 9 指標 (市区町村 5・都道府県 4) に、社会・人口統計体系がまだ出していない年度を足す。
 * 指標定義の supplementalSources (kind: retained-published, ingest: local-finance-years) が、e-Stat の取り込みで
 * この年度の行を消さないようにしている。この取り込みが値を作る唯一の場所。
 *
 * 値の出どころ:
 *   市区町村 — 総務省「市町村決算カード」(ingest-settlement-card.mjs が読み、健全化判断比率の基礎数値・公開中の値と照合する)
 *   都道府県 — 都道府県決算カードの git の台帳 (finance-cards.json)。実質公債費比率・将来負担比率は
 *             健全化判断比率の基礎数値 (都道府県) と 47 団体とも一致しなければ止まる
 *
 * 公開中の行 (FROM_EXISTING_THROUGH 以前の年度) は 1 バイトも変えない。足す年度の行だけを作り、その年度の中で順位を付ける
 * (値の大きい順・同じ値は同じ順位・値の無い行は順位なし。e-Stat の取り込みの assignRanks と同じ規則)。
 *
 * 原本:
 *   CI   — 非公開 R2 の open-data/raw (data/open-data/snapshots/<datasetId>.json の SHA-256 で照合)。
 *          保全 (open-data-source-archive.yml) が済んでいなければ止まる
 *   手元 — --src-dir <dir> (manifest.json と原本。ingest-settlement-card.mjs と同じ形)
 *
 * 使い方: node --import tsx packages/ops/src/open-data/ingest-local-finance-years.mjs [--src-dir <dir>] [--write-local] --out <報告>
 * 書く先は手元の観測値の置き場 (.local/r2 の statsR2Key) だけ。R2 へは書かない (external-metric-ingest.yml が報告のキーだけを上げる)。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { PREFECTURE_COUNT, to2DigitPrefCode } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { resolveMetricRecipe } from '../data/lib/stats-values-writer.mjs';
import { loadSnapshot } from './lib/archive.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';
import { parseKenzenkaBaseFigures } from './lib/parse-settlement-card.mjs';
import { PUBLISHED_METRICS, ingestSettlementCard } from './ingest-settlement-card.mjs';
import { privateReadStore } from './ingest-metric.mjs';

/** 社会・人口統計体系の値を使う最後の年度。これ以前の公開中の行は変えない */
export const FROM_EXISTING_THROUGH = '2022';
/** この取り込みが作る年度 */
export const ADD_YEARS = ['2023', '2024'];

/** 都道府県の指標 ↔ finance-cards.json の項目 ↔ 基礎数値の項目 (照合するものだけ) */
export const PREFECTURE_METRICS = [
  ['fiscal-strength-index-prefecture', 'fiscalIndex', null],
  ['current-balance-ratio', 'currentBalanceRatio', null],
  ['real-public-debt-service-ratio', 'debtServiceRatio', 'realDebtServiceRatio'],
  ['future-burden-ratio', 'futureBurdenRatio', 'futureBurdenRatio'],
];

/**
 * 公開中の 2020〜2022 年度の値 (社会・人口統計体系) と都道府県決算カードが違うと分かっている値。
 * 公開中の値を残す (この取り込みは既存の年度を変えない)。値の組まで一致するときだけ通し、新しい違いが出たら止まる。
 */
export const KNOWN_PREFECTURE_DIFFERENCES = {
  'real-public-debt-service-ratio|28|2022': { published: 15.5, card: 15.2 },
  'future-burden-ratio|28|2022': { published: 330.8, card: 326.4 },
};

/** 原本の保全先 (data/open-data/snapshots/<id>.json) と、手元の manifest の kind・年度 */
export const SOURCE_DATASETS = [
  ['soumu-settlement-card-municipal-fy2022', 'card', '2022'],
  ['soumu-settlement-card-municipal-fy2023', 'card', '2023'],
  ['soumu-settlement-card-municipal-fy2024', 'card', '2024'],
  ['soumu-kenzenka-base-figures-fy2023', 'kenzenka', '2023'],
  ['soumu-kenzenka-base-figures-fy2024', 'kenzenka', '2024'],
];

const same = (a, b) => a === b || (a != null && b != null && Math.abs(a - b) < 1e-9);

/** 年度ごとに、値の大きい順に順位を付ける。同じ値は同じ順位、null は順位なし */
export function assignRanks(rows) {
  const byYear = new Map();
  for (const r of rows) byYear.set(r.yearCode, [...(byYear.get(r.yearCode) ?? []), r]);
  for (const group of byYear.values()) {
    let prevValue = null; let prevRank = 0;
    group.filter((r) => r.value !== null).sort((a, b) => b.value - a.value).forEach((r, i) => {
      if (prevValue !== null && r.value === prevValue) r.rank = prevRank;
      else { r.rank = i + 1; prevRank = i + 1; prevValue = r.value; }
    });
    for (const r of group) if (r.value === null) r.rank = null;
  }
  return rows;
}

function withMeta(doc, rows, recipe, generatedAt) {
  const years = [...new Set(rows.map((r) => r.yearCode))].sort();
  return { ...doc, rows, meta: { ...doc.meta, rowCount: rows.length, yearRange: [years[0], years.at(-1)], generatedAt, recipe } };
}

/**
 * 市区町村の値を作る。published は公開中の cities.json、cards は年度 → 決算カードの行 (stage の rows)。
 * 公開中の年度 (FROM_EXISTING_THROUGH) で全団体の値が一致しなければ止まる。
 * 公開中の値が無く (null) カードに値がある団体 (東京都特別区の財政力指数など) は、公開中の扱いに合わせて足す年度も null にする。
 */
export function buildCityPayload({ metricKey, field, published, cards, recipe, generatedAt }) {
  const kept = published.rows.filter((r) => r.yearCode <= FROM_EXISTING_THROUGH);
  const base = kept.filter((r) => r.yearCode === FROM_EXISTING_THROUGH);
  assert.ok(base.length > 0, `${metricKey}: ${FROM_EXISTING_THROUGH} 年度の公開値が無い`);
  const byCode = new Map(base.map((r) => [r.areaCode, r]));
  const heldNull = new Set();
  const diffs = [];
  for (const c of cards[FROM_EXISTING_THROUGH]) {
    const p = byCode.get(c.areaCode);
    if (!p) continue;
    if (p.value === null && c[field] !== null) { heldNull.add(c.areaCode); continue; }
    if (!same(p.value, c[field])) diffs.push(`${c.areaCode} published=${p.value} card=${c[field]}`);
  }
  assert.equal(diffs.length, 0, `${metricKey} ${FROM_EXISTING_THROUGH}: 公開値と ${diffs.length} 件違う: ${diffs.slice(0, 5).join(' / ')}`);
  const unit = base[0].unit;
  const added = ADD_YEARS.flatMap((y) => {
    assert.ok(cards[y]?.length > 0, `${metricKey}: ${y} 年度の決算カードが無い`);
    return cards[y].map((c) => ({
      areaCode: c.areaCode,
      areaName: byCode.get(c.areaCode)?.areaName ?? `${c.prefName} ${c.name}`,
      yearCode: y, yearName: `${y}年度`,
      value: heldNull.has(c.areaCode) ? null : c[field],
      unit, rank: null, prefectureCode: to2DigitPrefCode(c.areaCode),
    }));
  });
  assignRanks(added);
  const rows = [...kept, ...added];
  const cityCountsByYear = {};
  for (const r of rows) cityCountsByYear[r.yearCode] = (cityCountsByYear[r.yearCode] ?? 0) + 1;
  return {
    payload: withMeta(published, rows, recipe, generatedAt),
    summary: { metricKey, entity: 'city', keptRows: kept.length, addedRows: added.length,
      addedNull: added.filter((r) => r.value === null).length, heldNullAsPublished: heldNull.size },
    cityCountsByYear,
  };
}

/**
 * 都道府県の値を作る。financeCards は finance-cards.json、prefBase は年度 → 基礎数値 (都道府県) の行。
 * 2020〜FROM_EXISTING_THROUGH 年度の公開中の値と台帳が KNOWN_PREFECTURE_DIFFERENCES 以外で違えば止まる。
 */
export function buildPrefecturePayload({ metricKey, field, baseField, published, financeCards, prefBase, recipe, generatedAt }) {
  const kept = published.rows.filter((r) => r.yearCode <= FROM_EXISTING_THROUGH);
  const unknown = []; const knownSeen = [];
  for (const r of kept.filter((x) => x.yearCode >= '2020')) {
    const card = financeCards[to2DigitPrefCode(r.areaCode)]?.years?.[r.yearCode]?.[field];
    if (same(r.value, card)) continue;
    const id = `${metricKey}|${to2DigitPrefCode(r.areaCode)}|${r.yearCode}`;
    const known = KNOWN_PREFECTURE_DIFFERENCES[id];
    if (known && same(known.published, r.value) && same(known.card, card)) knownSeen.push(id);
    else unknown.push(`${r.areaName} ${r.yearCode} published=${r.value} card=${card}`);
  }
  assert.equal(unknown.length, 0, `${metricKey}: 公開値と都道府県決算カードが ${unknown.length} 件違う: ${unknown.slice(0, 5).join(' / ')}`);
  const template = kept.filter((r) => r.yearCode === FROM_EXISTING_THROUGH);
  assert.equal(template.length, PREFECTURE_COUNT, `${metricKey}: ${FROM_EXISTING_THROUGH} 年度が ${template.length} 県`);
  const added = ADD_YEARS.flatMap((y) => template.map((r) => {
    const pc = to2DigitPrefCode(r.areaCode);
    const value = financeCards[pc]?.years?.[y]?.[field];
    assert.ok(typeof value === 'number' && Number.isFinite(value), `${metricKey} ${r.areaName} ${y}: 都道府県決算カードに値が無い`);
    if (baseField) {
      const b = prefBase[y]?.find((x) => to2DigitPrefCode(x.areaCode) === pc);
      assert.ok(b, `${metricKey} ${r.areaName} ${y}: 基礎数値が無い`);
      assert.ok(same(b[baseField], value), `${metricKey} ${r.areaName} ${y}: 決算カード ${value} と基礎数値 ${b[baseField]} が違う`);
    }
    return { ...r, yearCode: y, yearName: `${y}年度`, value, rank: null };
  }));
  assignRanks(added);
  const rows = [...kept, ...added];
  return {
    payload: withMeta(published, rows, recipe, generatedAt),
    summary: { metricKey, entity: 'prefecture', keptRows: kept.length, addedRows: added.length, knownDifferencesKept: knownSeen },
  };
}

/** 非公開 R2 の原本を SHA-256 で照合して dest に置き、ingest-settlement-card.mjs の manifest.json を作る */
export async function restoreSources({ root = ROOT, dest, store }) {
  const files = [];
  for (const [datasetId, kind, fiscalYear] of SOURCE_DATASETS) {
    const versions = loadSnapshot(root, datasetId).versions.filter((v) => v.status === 'archived');
    assert.ok(versions.length > 0, `${datasetId}: 原本が保全されていない (open-data-source-archive.yml を先に main で実行する)`);
    const entry = versions.at(-1);
    for (const f of entry.files.filter((x) => /\.(xlsx|xlsm)$/i.test(x.key))) {
      const object = await store.get(f.key);
      assert.ok(object, `原本が R2 に無い: ${f.key}`);
      assert.equal(sha256(object.body), f.sha256, `${f.key}: SHA-256 が保全時と違う`);
      const file = `${datasetId}-${path.basename(f.key)}`;
      fs.writeFileSync(path.join(dest, file), object.body);
      let fileKind = kind;
      if (kind === 'kenzenka') {
        // 基礎数値は都道府県と市区町村の 2 ファイル。団体の数で見分ける
        const n = (await parseKenzenkaBaseFigures(object.body)).length;
        fileKind = n === PREFECTURE_COUNT ? 'kenzenka-pref' : 'kenzenka-city';
      }
      files.push({ kind: fileKind, fiscalYear, file, url: f.url, sha256: f.sha256 });
    }
  }
  writeJson(path.join(dest, 'manifest.json'), { files });
  return files.length;
}

export async function ingestLocalFinanceYears({ root = ROOT, srcDir, writeLocal = false, out, store,
  readPublic = async (key) => {
    const res = await fetch(`${process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN}/${key}`, { signal: AbortSignal.timeout(60000) });
    assert.ok(res.ok, `HTTP ${res.status} ${key}`);
    return JSON.parse(await res.text());
  },
  recipeOf = resolveMetricRecipe, now = () => new Date().toISOString() }) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'local-finance-years-'));
  try {
    let src = srcDir;
    if (!src) {
      src = path.join(scratch, 'src');
      fs.mkdirSync(src);
      await restoreSources({ root, dest: src, store: store ?? await privateReadStore() });
    }
    const stageDir = path.join(scratch, 'stage');
    const verification = await ingestSettlementCard({ srcDir: src, stageDir, publishedYear: FROM_EXISTING_THROUGH, readPublic, now });
    const cards = Object.fromEntries([FROM_EXISTING_THROUGH, ...ADD_YEARS].map((y) => [y,
      JSON.parse(fs.readFileSync(path.join(stageDir, `settlement-card-${y}.json`), 'utf8')).rows]));
    const manifest = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
    const prefBase = {};
    for (const y of ADD_YEARS) {
      const f = manifest.files.find((x) => x.kind === 'kenzenka-pref' && x.fiscalYear === y);
      assert.ok(f, `${y} 年度の健全化判断比率の基礎数値 (都道府県) が無い`);
      prefBase[y] = await parseKenzenkaBaseFigures(fs.readFileSync(path.join(src, f.file)));
      assert.equal(prefBase[y].length, PREFECTURE_COUNT, `基礎数値 (都道府県) ${y}: ${prefBase[y].length} 団体`);
    }
    const financeCards = JSON.parse(fs.readFileSync(path.join(root, 'apps/web/src/features/local-finance-dashboard/data/finance-cards.json'), 'utf8'));

    const generatedAt = now();
    const built = [];
    for (const [metricKey, field] of PUBLISHED_METRICS) {
      const key = statsR2Key(metricKey, 'city');
      built.push({ key, ...buildCityPayload({ metricKey, field, published: await readPublic(key), cards, recipe: recipeOf(metricKey), generatedAt }) });
    }
    for (const [metricKey, field, baseField] of PREFECTURE_METRICS) {
      const key = statsR2Key(metricKey, 'prefecture');
      built.push({ key, ...buildPrefecturePayload({ metricKey, field, baseField, published: await readPublic(key), financeCards, prefBase, recipe: recipeOf(metricKey), generatedAt }) });
    }
    // すべて作れてから書く (途中で止まったときに一部だけ書き換わった状態を残さない)
    const files = built.map(({ key, payload, cityCountsByYear }) => {
      const content = `${JSON.stringify(payload, null, 2)}\n`;
      if (writeLocal) {
        fs.mkdirSync(path.dirname(path.join(root, '.local/r2', key)), { recursive: true });
        fs.writeFileSync(path.join(root, '.local/r2', key), content);
      }
      return { key, sha256: sha256(content), preservedNullRows: payload.rows.filter((r) => r.value === null).length,
        ...(cityCountsByYear ? { cityCountsByYear } : {}) };
    });
    const report = { status: 'PASS', generatedAt, localStaged: writeLocal, metrics: files.length, addedYears: ADD_YEARS,
      files, series: built.map((b) => b.summary),
      sourceChecks: { baseFiguresCompared: verification.baseFiguresCompared, publishedCompared: verification.publishedCompared, inputs: verification.inputs } };
    if (out) writeJson(path.resolve(root, out), report);
    return report;
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
}

export async function main(args = process.argv.slice(2)) {
  const { values: o } = parseArgs({ args, options: { 'src-dir': { type: 'string' }, 'write-local': { type: 'boolean', default: false }, out: { type: 'string' } } });
  const report = await ingestLocalFinanceYears({ srcDir: o['src-dir'] && path.resolve(o['src-dir']), writeLocal: o['write-local'], out: o.out });
  console.log(JSON.stringify({ status: report.status, files: report.files.map((f) => f.key), series: report.series }, null, 1));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
