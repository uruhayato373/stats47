#!/usr/bin/env node
/**
 * 総務省「市町村決算カード」(年度ごと・都道府県ごとの xlsx) と「健全化判断比率の基礎数値」(xlsm) から、
 * 市区町村の財政指標の表を作り、照合の結果と一緒に手元の stage に書く。R2 へは書かない (公開中の指標も変えない)。
 *
 * 入力: --src-dir の manifest.json ({ files: [{ kind, fiscalYear, file, url, sha256 }] })。kind は card | kenzenka-city。
 *       ファイルの SHA-256 が manifest と違えば止まる (原本の差し替えに気づくため)。
 * 検査 (1〜3 は 1 件でも外れたら止まる。4・5 は一覧に出すだけ):
 *   1. 各年度 1,741 団体 (令和4〜6年度の団体数)。全シートの見出しが想定の番地にある (parse-settlement-card.mjs)
 *   2. 同じ年度の基礎数値と、実質公債費比率・将来負担比率が一致し、標準財政規模が 1 千円未満の差 (基礎数値は端数を持つ)
 *   3. 公開中の市区町村の値 (社会・人口統計体系。--published-year の年度) と、同じ団体の値がすべて一致
 *   4. カードの前年度の列と、前年度のカードの当年度の値の違い (後からの訂正)
 *   5. 前年度からの大きな動き (閾値は JUMP)
 *
 * 手元: node packages/ops/src/open-data/ingest-settlement-card.mjs --src-dir <dir> --stage-dir <dir> [--published-year 2022]
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { sha256, writeJson } from './lib/contracts.mjs';
import { CARD_FIELDS, nameKey, parseCardWorkbook, parseKenzenkaBaseFigures } from './lib/parse-settlement-card.mjs';

export const EXPECTED_MUNICIPALITIES = 1741;

/** 公開中の市区町村の指標 (社会・人口統計体系) ↔ カードのキー。 */
export const PUBLISHED_METRICS = [
  ['fiscal-strength-index', 'fiscalStrengthIndex'],
  ['current-balance-ratio-city', 'currentBalanceRatio'],
  ['real-public-debt-service-ratio-city', 'realDebtServiceRatio'],
  ['future-burden-ratio-city', 'futureBurdenRatio'],
  ['real-balance-ratio-city', 'realBalanceRatio'],
];

/** 一覧に出す前年度からの動きの幅 (読み物で取り上げる前に確かめる団体を拾うため。判定には使わない)。 */
export const JUMP = { fiscalStrengthIndex: 0.1, currentBalanceRatio: 8, realDebtServiceRatio: 3, futureBurdenRatio: 40, realBalanceRatio: 8 };

const same = (a, b, tol = 1e-9) => (a === null && b === null) || (a !== null && b !== null && Math.abs(a - b) <= tol);

export function loadManifest(srcDir) {
  const manifest = JSON.parse(fs.readFileSync(path.join(srcDir, 'manifest.json'), 'utf8'));
  for (const f of manifest.files) {
    const buf = fs.readFileSync(path.join(srcDir, f.file));
    assert.equal(sha256(buf), f.sha256, `${f.file}: SHA-256 が manifest と違う`);
  }
  return manifest;
}

/** 年度 → Map(nameKey → { areaCode, ...カードの結果, file }) */
export async function readCards(srcDir, manifest, codeByName) {
  const years = new Map();
  for (const f of manifest.files.filter((x) => x.kind === 'card')) {
    const sheets = await parseCardWorkbook(fs.readFileSync(path.join(srcDir, f.file)));
    const byName = years.get(f.fiscalYear) ?? new Map();
    for (const s of sheets) {
      const key = nameKey(s.prefName, s.name);
      assert.ok(!byName.has(key), `${f.fiscalYear} ${key}: 同じ団体が 2 回ある`);
      const areaCode = codeByName.get(key);
      assert.ok(areaCode, `${f.fiscalYear} ${key}: 団体コードが基礎数値に無い`);
      byName.set(key, { ...s, areaCode, file: { url: f.url, sha256: f.sha256 } });
    }
    years.set(f.fiscalYear, byName);
  }
  for (const [fy, m] of years) assert.equal(m.size, EXPECTED_MUNICIPALITIES, `${fy}: ${m.size} 団体`);
  return years;
}

/**
 * カードと基礎数値 (官報告示と同じ値) が違うと分かっている値。どれも翌年度のカードの前年度の列が基礎数値と同じで、
 * カードの方が後から訂正された (2026-12-18 に確かめた)。値の組まで一致するときだけ通し、基礎数値の値を採る。
 */
export const KNOWN_CARD_ERRATA = {
  '2023|千葉県|鴨川市|realDebtServiceRatio': { card: 9.8, base: 9.9 },
  '2023|熊本県|水上村|realDebtServiceRatio': { card: 12.1, base: 11.7 },
  '2023|沖縄県|座間味村|realDebtServiceRatio': { card: 9.8, base: 10.3 },
};

/** 検査 2。既知の訂正以外の違いがあれば止まる。既知の訂正は基礎数値の値に置き換える。比べた値の数と置き換えを返す。 */
export function assertMatchesBaseFigures(fy, cards, base) {
  const byName = new Map(base.map((b) => [nameKey(b.prefName, b.name), b]));
  let compared = 0;
  const diffs = []; const corrected = [];
  for (const [key, c] of cards) {
    const b = byName.get(key);
    assert.ok(b, `${fy} ${key}: 基礎数値に無い`);
    for (const k of ['realDebtServiceRatio', 'futureBurdenRatio']) {
      compared++;
      if (same(c.current[k], b[k])) continue;
      const known = KNOWN_CARD_ERRATA[`${fy}|${key}|${k}`];
      if (known && known.card === c.current[k] && known.base === b[k]) {
        corrected.push({ areaCode: c.areaCode, name: key, field: k, card: c.current[k], adopted: b[k] });
        c.current[k] = b[k];
      } else diffs.push(`${key} ${k} card=${c.current[k]} base=${b[k]}`);
    }
    compared++;
    if (!same(c.current.standardFiscalScale, b.standardFiscalScale, 1)) diffs.push(`${key} 標準財政規模 card=${c.current.standardFiscalScale} base=${b.standardFiscalScale}`);
  }
  assert.equal(diffs.length, 0, `${fy}: 基礎数値と ${diffs.length} 件違う: ${diffs.slice(0, 5).join(' / ')}`);
  return { compared, corrected };
}

/** 検査 3。公開中の値が有る団体はすべて一致すること。カードに有って公開に無い団体 (特別区など) は数えて返す。 */
export function assertMatchesPublished(metricKey, field, cards, published, fy) {
  const pub = new Map(published.rows.filter((r) => r.yearCode === fy).map((r) => [r.areaCode, r.value]));
  assert.ok(pub.size > 0, `${metricKey}: ${fy} 年度の公開値が無い`);
  let equal = 0; const onlyCard = []; const diffs = [];
  for (const c of cards.values()) {
    const p = pub.has(c.areaCode) ? pub.get(c.areaCode) : null;
    const v = c.current[field];
    if (p === null && v !== null) { onlyCard.push(`${c.prefName}${c.name}`); continue; }
    if (same(v, p)) equal++; else diffs.push(`${c.prefName}${c.name} card=${v} published=${p}`);
  }
  assert.equal(diffs.length, 0, `${metricKey} ${fy}: 公開値と ${diffs.length} 件違う: ${diffs.slice(0, 5).join(' / ')}`);
  return { equal, onlyCard };
}

/** 検査 4・5 (一覧だけ)。 */
export function listRevisionsAndJumps(cur, prev) {
  const revisions = []; const jumps = [];
  for (const [key, c] of cur) {
    const p = prev.get(key);
    if (!p) continue;
    for (const [k] of CARD_FIELDS) {
      if (!(k in c.previous)) continue;
      if (!same(c.previous[k], p.current[k])) revisions.push({ areaCode: c.areaCode, name: `${c.prefName}${c.name}`, field: k, previousCard: p.current[k], laterCard: c.previous[k] });
    }
    for (const [k, t] of Object.entries(JUMP)) {
      const a = p.current[k]; const b = c.current[k];
      if (a !== null && b !== null && Math.abs(b - a) > t) jumps.push({ areaCode: c.areaCode, name: `${c.prefName}${c.name}`, field: k, from: a, to: b });
    }
  }
  return { revisions, jumps };
}

const toRows = (fy, cards) => [...cards.values()].sort((a, b) => a.areaCode.localeCompare(b.areaCode)).map((c) => ({
  areaCode: c.areaCode, prefName: c.prefName, name: c.name, municipalityType: c.municipalityType, fiscalYear: fy,
  ...c.current, source: { ...c.file, sheet: c.sheet },
}));

export async function ingestSettlementCard({ srcDir, stageDir, publishedYear = '2022', now = () => new Date().toISOString(),
  readPublic = async (key) => {
    const res = await fetch(`${process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN}/${key}`, { signal: AbortSignal.timeout(60000) });
    assert.ok(res.ok, `HTTP ${res.status} ${key}`);
    return JSON.parse(await res.text());
  } }) {
  const manifest = loadManifest(srcDir);
  const baseByYear = new Map();
  for (const f of manifest.files.filter((x) => x.kind === 'kenzenka-city')) {
    const rows = await parseKenzenkaBaseFigures(fs.readFileSync(path.join(srcDir, f.file)));
    assert.equal(rows.length, EXPECTED_MUNICIPALITIES, `基礎数値 ${f.fiscalYear}: ${rows.length} 団体`);
    baseByYear.set(f.fiscalYear, rows);
  }
  const latestBase = [...baseByYear.keys()].sort().at(-1);
  const codeByName = new Map(baseByYear.get(latestBase).map((b) => [nameKey(b.prefName, b.name), b.areaCode]));
  const cards = await readCards(srcDir, manifest, codeByName);
  const fys = [...cards.keys()].sort();

  const baseCompared = {};
  for (const fy of fys) if (baseByYear.has(fy)) baseCompared[fy] = assertMatchesBaseFigures(fy, cards.get(fy), baseByYear.get(fy));
  const published = {};
  if (cards.has(publishedYear)) {
    for (const [metricKey, field] of PUBLISHED_METRICS) {
      const r = assertMatchesPublished(metricKey, field, cards.get(publishedYear), await readPublic(statsR2Key(metricKey, 'city')), publishedYear);
      published[metricKey] = { equal: r.equal, onlyInCard: r.onlyCard.length, onlyInCardExamples: r.onlyCard.slice(0, 5) };
    }
  }
  const changes = {};
  for (let i = 1; i < fys.length; i++) changes[`${fys[i - 1]}->${fys[i]}`] = listRevisionsAndJumps(cards.get(fys[i]), cards.get(fys[i - 1]));

  fs.mkdirSync(stageDir, { recursive: true });
  const files = [];
  for (const fy of fys) {
    const out = path.join(stageDir, `settlement-card-${fy}.json`);
    writeJson(out, { source: '総務省 市町村決算カード', fiscalYear: fy, units: Object.fromEntries(CARD_FIELDS.map((f) => [f[0], f[5]])), rows: toRows(fy, cards.get(fy)) });
    files.push({ path: out, sha256: sha256(fs.readFileSync(out)) });
  }
  for (const [fy, rows] of baseByYear) {
    if (cards.has(fy)) continue;
    const out = path.join(stageDir, `kenzenka-base-${fy}.json`);
    writeJson(out, { source: '総務省 健全化判断比率の基礎数値 (確報値)', fiscalYear: fy, units: { standardFiscalScale: '千円', ratios: '％' }, rows });
    files.push({ path: out, sha256: sha256(fs.readFileSync(out)) });
  }
  const report = { status: 'PASS', generatedAt: now(), fiscalYears: fys, municipalities: EXPECTED_MUNICIPALITIES,
    inputs: manifest.files.map(({ kind, fiscalYear, url, sha256: s }) => ({ kind, fiscalYear, url, sha256: s })),
    baseFiguresCompared: baseCompared, publishedYear, publishedCompared: published,
    changes: Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, { revisions: v.revisions, jumpCount: v.jumps.length, jumps: v.jumps }])), files };
  writeJson(path.join(stageDir, 'verification.json'), report);
  return report;
}

export async function main(args = process.argv.slice(2)) {
  const { values: o } = parseArgs({ args, options: { 'src-dir': { type: 'string' }, 'stage-dir': { type: 'string' }, 'published-year': { type: 'string', default: '2022' } } });
  assert.ok(o['src-dir'] && o['stage-dir'], '--src-dir と --stage-dir が要る');
  const r = await ingestSettlementCard({ srcDir: path.resolve(o['src-dir']), stageDir: path.resolve(o['stage-dir']), publishedYear: o['published-year'] });
  console.log(JSON.stringify({ status: r.status, fiscalYears: r.fiscalYears, baseFiguresCompared: r.baseFiguresCompared, publishedCompared: r.publishedCompared,
    revisions: Object.fromEntries(Object.entries(r.changes).map(([k, v]) => [k, v.revisions.length])),
    jumps: Object.fromEntries(Object.entries(r.changes).map(([k, v]) => [k, v.jumpCount])) }, null, 1));
  return r;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
