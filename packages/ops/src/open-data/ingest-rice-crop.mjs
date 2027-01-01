#!/usr/bin/env node
/**
 * 農林水産省「作物統計」収穫量累年統計 水稲 (都道府県別 .xls) から、水稲の作付面積・10a 当たり収量・収穫量 (いずれも子実用・年産) の
 * 2019 年産以降を作る。対象は rice-cultivated-area・rice-yield-per-10a・rice-harvest-volume の 3 指標。
 *
 * 原本は e-Stat のファイル (全国 1 本と 47 県の 47 本) で、SHA-256 を下の MANIFEST に固定する。値が変わったら止まる。
 * 検査 (どれか 1 つでも外れたら何も書かない):
 *   1. 各年の 47 県の合計が全国の行と丸めの範囲で一致 (作付面積・収穫量)、合計から出した 10a 当たり収量が全国の行と 1kg 以内
 *   2. 各県・各年で 作付面積 × 10a 当たり収量 が収穫量と丸めの範囲で合う
 *   3. 公開中の値 (2019 年産) と同じ年・県の値がすべて一致 (差し替え前は e-Stat 0003418934)
 *
 * 手元: node --import tsx packages/ops/src/open-data/ingest-rice-crop.mjs --download <dir>
 *       node --import tsx packages/ops/src/open-data/ingest-rice-crop.mjs --src-dir <dir> [--write-local | --stage-dir <dir>] [--out <report>]
 * 取得は公開ページの読み取りだけ (e-Stat の appId は使わない)。R2 へは書かない。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';
import { parseRiceWorkbook } from './lib/parse-rice-crop.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

export const NATIONAL = '全国';
export const DOWNLOAD_URL = (statInfId) => `https://www.e-stat.go.jp/stat-search/file-download?statInfId=${statInfId}&fileKind=0`;

/** 2026-12-17 に取得した確報 (令和7年産。公表 2026-03-30)。名前は各ファイルのシート見出しと同じ。 */
export const MANIFEST = [
  { name: '全国', statInfId: '000040433903', sha256: '400cec5064933ef66c99b4998271272cb1619375940eb6975c9427a1f3e03e80' },
  { name: '北海道', statInfId: '000040433904', sha256: 'e84b46801d12cc52b76b8677e9d4f45714b638d9aa02271b1486996d0052163d' },
  { name: '青森', statInfId: '000040433915', sha256: '65b51b8db6c474a4295ddc98563e06c732e1b5749566061cecc7115550a2f7c4' },
  { name: '岩手', statInfId: '000040434136', sha256: 'c6444da8429f176772c130f4c472e6dcfb08759db3cb4a24cbb79e4be7f1cc12' },
  { name: '宮城', statInfId: '000040434137', sha256: 'c68bc0941d92cf9dff76cf1729ee3e62ab62bbff24f3a63688f1e1630cfc67b5' },
  { name: '秋田', statInfId: '000040434138', sha256: '7f6ffa21968e86a38345d9c40d605ccf57870fc5014eecb05a3d42781a0011a5' },
  { name: '山形', statInfId: '000040434139', sha256: '9de6b117e1334760b0bea2753f6ccb5a9a0f7ff805f80a65b8fb8d93be4aab6d' },
  { name: '福島', statInfId: '000040434140', sha256: '0b4696f99474bb4bd9ebc8d3fbc5a7bea28e7a8f62d966feec97b3241a0b598d' },
  { name: '茨城', statInfId: '000040434141', sha256: '9a764de52e4cb086c85ec75e99889d3e93d65fef76f82ab36dd50365521882d0' },
  { name: '栃木', statInfId: '000040434142', sha256: '1acf36c3a806074c224452c869954c39dc1eeb366b478e1690bbb50b23a9d577' },
  { name: '群馬', statInfId: '000040434143', sha256: 'dfe25ffa8fab25ec8f8fd2a7ff851dc195e06d1310262f0afe0102f75705c442' },
  { name: '埼玉', statInfId: '000040434144', sha256: 'ce7ac61fde3108b8b1829243f9e74e56c5997eb1ff6436c5ed44955037c10085' },
  { name: '千葉', statInfId: '000040434145', sha256: 'a73971302f03dc64aa52caab8127fabb5cea27a4a8641b9d49bfe472412f13bb' },
  { name: '東京', statInfId: '000040434146', sha256: '80bf83a80faa0e551e9f1e8f77458bede135833b34bc38c7b476663d46519fe4' },
  { name: '神奈川', statInfId: '000040434147', sha256: '1a7e641a560a1df9c0128430f3edfa965ae9e267cdbe90eace6d736354c78156' },
  { name: '新潟', statInfId: '000040434148', sha256: 'b3ec0f51199a9d87a86a00db97446982790dd5c2867433bc3fd480ac9419a71e' },
  { name: '富山', statInfId: '000040434149', sha256: 'a687841689ee54be94dab7e9b99d3c62a24f1e6f02a1845246d60287f0014a34' },
  { name: '石川', statInfId: '000040434150', sha256: 'ea12fb7dac4467d460f41ebd14c84e26226114105a9556e8150d12cdc0d9e41e' },
  { name: '福井', statInfId: '000040434151', sha256: '8c03706aac7e13093872a5af18836ed1dcc11744cb560aa7a325c1729a55d7a2' },
  { name: '山梨', statInfId: '000040434152', sha256: '8501932eb5b1cc053c987121e93046089b1b085499392999a6144d6fe9b98ebe' },
  { name: '長野', statInfId: '000040434153', sha256: 'ac8532db3db2c4515f5ae68ecf7695dc3db7847665c5d21b86b0f5aa1a5cc0c9' },
  { name: '岐阜', statInfId: '000040434154', sha256: '1d114c57864a127c6eac2f982edea47b3fe41ff751bf8f6d185683660bdb7766' },
  { name: '静岡', statInfId: '000040434155', sha256: 'a3243fb6be4e8b22af855111a5cdc9b04e0d70ede8160e9ebec478fa7f44f146' },
  { name: '愛知', statInfId: '000040434156', sha256: 'cbf7e76923b80c85b6adc869b4d711f973a3e9d13bc7aba4fd84a38b50694cc1' },
  { name: '三重', statInfId: '000040434157', sha256: 'cce6c292a5efe39466659c597b669b0f4718733b3816de662e5060d4fa41e6ef' },
  { name: '滋賀', statInfId: '000040434158', sha256: 'd6d8e5190775e5848d8e132ea51f9393c13a1283145ed81a820b512c00772615' },
  { name: '京都', statInfId: '000040434159', sha256: 'c20e0cd943a54866728d1eb2a663bec7b4532246da58c347c4d8646283e3ee77' },
  { name: '大阪', statInfId: '000040434160', sha256: '06ad5dab2468e9773e666789820961cebf26d3b620ee4f883a1e4a1052996a8a' },
  { name: '兵庫', statInfId: '000040434161', sha256: '2b678130df4db82798329448b86fdcdcb3ea5c17b5f69fcac596395e60affc81' },
  { name: '奈良', statInfId: '000040434162', sha256: 'dc981b1432a0ef48bf1473bcb937dfbb884d9e227dc2c7514bda321e6778eae9' },
  { name: '和歌山', statInfId: '000040434163', sha256: '6eea6bb85d1b376c6c5ec48c928e0519365aef19b9bf90081d5749b7f2403945' },
  { name: '鳥取', statInfId: '000040434164', sha256: '90f548b86caea2f281dcfcb0493effe79d97f9ac1df9e48c33cec1f48a472d54' },
  { name: '島根', statInfId: '000040434165', sha256: '02cea6ed75057dde25d914090e943bf6c0b7333cbe539233b34a7cb7ebdaefaa' },
  { name: '岡山', statInfId: '000040434166', sha256: 'd2ccd9b804bff5df4fe5522cfac9ae65a2658350809f5a1a0aaeeba5de1973f4' },
  { name: '広島', statInfId: '000040434167', sha256: 'a2ff4ec5f9cb9e20387c9f6c36674b04f95f4cb6a07f0f15974450eb4a994289' },
  { name: '山口', statInfId: '000040434168', sha256: 'eb4cc0e25e290b243efd19be5b377f4a61e9013f19ed05178dd3c1bb4018b7e5' },
  { name: '徳島', statInfId: '000040434169', sha256: 'b12f5a7ce816b1a45f5957cbba9df2e821357f8c9c98c38f01d48450608aced5' },
  { name: '香川', statInfId: '000040434170', sha256: '3ec0d4807d9642ad051ab0b159cfce834eb460001a8d5a9d802246a9774c4556' },
  { name: '愛媛', statInfId: '000040434171', sha256: 'f7822bd02ff9deb22956ceb3afb7fdc7802eaf916d3ff5c7413f1392e23b1511' },
  { name: '高知', statInfId: '000040434172', sha256: '09e25dca0e3d1a3594efb04395358b0711c1223a36b7b3f1164e9d12643efed1' },
  { name: '福岡', statInfId: '000040434173', sha256: '4a3ce305ae06d91bd405a6ee06631835005668c9d7821df8db7fbadfcb7a9b91' },
  { name: '佐賀', statInfId: '000040434174', sha256: '8c76ca81ae2491582534bae226643f7c2b2fb0180920c30177e5273b2984ed76' },
  { name: '長崎', statInfId: '000040434175', sha256: '8187555693c89c2e62f956fc497256c7fb0e16f2564df2509af4f5a66b1c91f5' },
  { name: '熊本', statInfId: '000040434176', sha256: '6e6cdb1b73a99655ce9cb650507828311d2ea16e7f022eb9f79c558b2518aaab' },
  { name: '大分', statInfId: '000040434177', sha256: '51f8d2c91012fdfacd9d97440866fe2a931433aca2782c66ae9714b7a2049d10' },
  { name: '宮崎', statInfId: '000040434178', sha256: '86b31d267c475295dd15405143bfc4cbf06a8374abce20b598194c111003d21b' },
  { name: '鹿児島', statInfId: '000040434179', sha256: 'cda3f3df16af6ea7692b1e4df17811f24087523f6bb1596d663181151e88aaca' },
  { name: '沖縄', statInfId: '000040433914', sha256: '221de410090935392b82d47790192686b3b5fedb8f2d624aefec1061214f2406' },
];

/** 指標 → 取り出す値。unit は指標定義と一致しなければ書かない。 */
export const METRICS = [
  { key: 'rice-cultivated-area', field: 'area', unit: 'ha' },
  { key: 'rice-yield-per-10a', field: 'yieldPer10a', unit: 'kg' },
  { key: 'rice-harvest-volume', field: 'harvest', unit: 't' },
];

/** 公表値の丸めの幅 (原本の値の並びから確かめた: 作付面積は 1000ha 以上で 10ha 刻み、収穫量は 1 万 t 以上で 100t・1000t 以上で 10t 刻み)。 */
export const areaStep = (v) => (v >= 1000 ? 10 : 1);
export const harvestStep = (v) => (v >= 10000 ? 100 : v >= 1000 ? 10 : 1);
const NATIONAL_AREA_STEP = 1000;
const NATIONAL_HARVEST_STEP = 1000;

const shortName = (prefName) => (prefName === '北海道' ? prefName : prefName.slice(0, -1));

/** ディレクトリの <名前>.xls を MANIFEST の SHA-256 と照合して読む。 */
export function loadSources(srcDir) {
  const sources = new Map();
  for (const { name, sha256: expected } of MANIFEST) {
    const buffer = fs.readFileSync(path.join(srcDir, `${name}.xls`));
    assert.equal(sha256(buffer), expected, `${name}: SHA-256 mismatch (the published file changed)`);
    sources.set(name, parseRiceWorkbook(buffer, name));
  }
  return sources;
}

/**
 * この取り込みが原典から作る年。それより前の年は e-Stat の累年の表から data-refresh が足す (`supplementalSources`) ので、
 * 公開中の値をそのまま残す。
 */
export function ownYears(config) {
  const supplied = (config.supplementalSources ?? []).filter((s) => (s.entities ?? ['prefecture']).includes('prefecture')).flatMap((s) => [...s.years]);
  return { from: supplied.length > 0 ? Math.max(...supplied) + 1 : config.years.from, to: config.years.to };
}

/** sources(名前 → 解析結果) → 3 指標の行 { key: [{areaCode, areaName, yearCode, value}] }。欠測・年の欠けは落とす。 */
export function buildRiceRows({ sources, from, to }) {
  assert.ok(Number.isInteger(from) && Number.isInteger(to) && from <= to, 'years must be {from,to}');
  const rows = Object.fromEntries(METRICS.map((m) => [m.key, []]));
  for (const p of PREFECTURES) {
    const parsed = sources.get(shortName(p.prefName));
    assert.ok(parsed, `${p.prefName}: source missing`);
    for (let year = from; year <= to; year++) {
      const v = parsed.years.get(String(year));
      assert.ok(v, `${p.prefName} ${year}: no row`);
      for (const m of METRICS) {
        assert.ok(Number.isFinite(v[m.field]), `${p.prefName} ${year} ${m.field}: no value`);
        rows[m.key].push({ areaCode: p.prefCode, areaName: p.prefName, yearCode: String(year), value: v[m.field] });
      }
    }
  }
  return rows;
}

/** 検査 1・2。外れたら落とす。比べた年と最大の差を返す。 */
export function assertConsistency({ sources, from, to }) {
  const prefs = PREFECTURES.map((p) => sources.get(shortName(p.prefName)));
  const national = sources.get(NATIONAL);
  const report = [];
  for (let year = from; year <= to; year++) {
    const y = String(year);
    const nat = national.years.get(y);
    assert.ok(nat, `${NATIONAL} ${year}: no row`);
    const values = prefs.map((s) => s.years.get(y));
    const sumArea = values.reduce((s, v) => s + v.area, 0);
    const sumHarvest = values.reduce((s, v) => s + v.harvest, 0);
    const areaTol = values.reduce((s, v) => s + areaStep(v.area) / 2, 0) + NATIONAL_AREA_STEP / 2;
    const harvestTol = values.reduce((s, v) => s + harvestStep(v.harvest) / 2, 0) + NATIONAL_HARVEST_STEP / 2;
    assert.ok(Math.abs(sumArea - nat.area) <= areaTol, `${year}: area sum ${sumArea} vs national ${nat.area} (tol ${areaTol})`);
    assert.ok(Math.abs(sumHarvest - nat.harvest) <= harvestTol, `${year}: harvest sum ${sumHarvest} vs national ${nat.harvest} (tol ${harvestTol})`);
    const yieldFromSum = (sumHarvest / sumArea) * 100;
    assert.ok(Math.abs(yieldFromSum - nat.yieldPer10a) <= 1, `${year}: yield from sums ${yieldFromSum.toFixed(2)} vs national ${nat.yieldPer10a}`);
    let worst = 0;
    prefs.forEach((s, i) => {
      const v = values[i];
      const calc = (v.area * v.yieldPer10a) / 100;
      const tol = (areaStep(v.area) / 2) * (v.yieldPer10a / 100) + (v.area * 0.5) / 100 + harvestStep(v.harvest) / 2;
      const diff = Math.abs(calc - v.harvest);
      assert.ok(diff <= tol, `${PREFECTURES[i].prefName} ${year}: area*yield=${calc.toFixed(1)} vs harvest ${v.harvest} (tol ${tol.toFixed(1)})`);
      worst = Math.max(worst, diff / tol);
    });
    report.push({ year: y, national: { area: nat.area, yieldPer10a: nat.yieldPer10a, harvest: nat.harvest },
      sum: { area: sumArea, harvest: sumHarvest, yieldPer10a: Number(yieldFromSum.toFixed(2)) }, worstAreaYieldToleranceUse: Number(worst.toFixed(2)) });
  }
  return report;
}

/** 検査 3: 公開中の行は 1 つも落とさず、同じ年・県の値を変えない。比べた行数を返す。 */
export function assertMatchesPublished(metricKey, rows, published) {
  assert.equal(published?.metricKey, metricKey, 'published metricKey mismatch');
  const next = new Map(rows.map((r) => [`${r.yearCode}:${r.areaCode}`, r.value]));
  const compared = published.rows.filter((r) => r.value !== null);
  assert.ok(compared.length > 0, `${metricKey}: published values are empty`);
  const differences = compared.filter((r) => next.get(`${r.yearCode}:${r.areaCode}`) !== r.value);
  assert.equal(differences.length, 0, `${metricKey}: ${differences.length} published values differ: ${differences.slice(0, 5)
    .map((r) => `${r.yearCode} ${r.areaName} published=${r.value} source=${next.get(`${r.yearCode}:${r.areaCode}`)}`).join(' / ')}`);
  return compared.length;
}

export async function downloadSources(dir, fetchFile = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  assert.ok(response.ok, `HTTP ${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
}) {
  fs.mkdirSync(dir, { recursive: true });
  for (const { name, statInfId, sha256: expected } of MANIFEST) {
    const buffer = await fetchFile(DOWNLOAD_URL(statInfId));
    assert.equal(sha256(buffer), expected, `${name}: SHA-256 mismatch (the published file changed)`);
    fs.writeFileSync(path.join(dir, `${name}.xls`), buffer);
  }
  return MANIFEST.length;
}

export async function ingestRiceCrop({ configs, srcDir, root = ROOT, writeLocal = false, stageDir, out,
  readPublic = async (key) => {
    const response = await fetch(`${process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN}/${key}`, { signal: AbortSignal.timeout(60000) });
    assert.ok(response.ok, `Public values HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }, now = () => new Date().toISOString() }) {
  const { from, to } = ownYears(configs[METRICS[0].key]);
  for (const m of METRICS) {
    const c = configs[m.key];
    assert.ok(c, `${m.key}: config missing`);
    assert.equal(c.source.kind, 'external', `${m.key}: source must be external`);
    assert.equal(c.unit, m.unit, `${m.key}: unit mismatch`);
    assert.equal(c.yearFormat, 'calendar', `${m.key}: yearFormat`);
    assert.deepEqual(ownYears(c), { from, to }, `${m.key}: years differ between metrics`);
  }
  const sources = loadSources(srcDir);
  const consistency = assertConsistency({ sources, from, to });
  const rows = buildRiceRows({ sources, from, to });
  const outDir = stageDir ? path.resolve(stageDir) : path.join(root, '.local/r2/app/stats');
  assert.ok(writeLocal || stageDir, 'pass --write-local or --stage-dir');
  const files = [];
  const compared = {};
  const kept = {};
  for (const m of METRICS) {
    const key = statsR2Key(m.key, 'prefecture');
    const published = parseStatsValuesPayload(JSON.parse(String(await readPublic(key))));
    kept[m.key] = published.rows.filter((r) => Number(r.yearCode) < from)
      .map(({ areaCode, areaName, yearCode, value }) => ({ areaCode, areaName, yearCode, value }));
    compared[m.key] = assertMatchesPublished(m.key, [...kept[m.key], ...rows[m.key]], published);
  }
  for (const m of METRICS) {
    const config = configs[m.key];
    const { outPath } = writeStatsValues({ metricKey: m.key, unit: m.unit, rows: [...kept[m.key], ...rows[m.key]], yearFormat: config.yearFormat,
      recipe: buildRecipe(config), outDir });
    const content = fs.readFileSync(outPath);
    parseStatsValuesPayload(JSON.parse(String(content)));
    files.push({ key: statsR2Key(m.key, 'prefecture'), sha256: sha256(content), path: outPath });
  }
  const report = { status: 'PASS', generatedAt: now(), localStaged: Boolean(writeLocal), metrics: METRICS.length, rows: METRICS.length * PREFECTURES.length * (to - from + 1),
    years: [String(from), String(to)], publishedComparedRows: compared, consistency, files };
  if (out) writeJson(path.resolve(root, out), report);
  return report;
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    download: { type: 'string' }, 'src-dir': { type: 'string' }, 'write-local': { type: 'boolean', default: false },
    'stage-dir': { type: 'string' }, out: { type: 'string' },
  } });
  if (options.download) {
    console.log(JSON.stringify({ status: 'PASS', downloaded: await downloadSources(path.resolve(options.download)) }));
    return undefined;
  }
  assert.ok(options['src-dir'], '--src-dir <dir> is required (get it with --download <dir>)');
  const { METRICS_REGISTRY } = requireTs('../../../data-configs/src/registry.ts', import.meta.url);
  const report = await ingestRiceCrop({ configs: METRICS_REGISTRY, srcDir: path.resolve(options['src-dir']),
    writeLocal: options['write-local'], stageDir: options['stage-dir'], out: options.out });
  console.log(JSON.stringify({ status: report.status, rows: report.rows, years: report.years, publishedComparedRows: report.publishedComparedRows }));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
