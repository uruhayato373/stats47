/**
 * 手動投入 (fetcherKey:"manual") metric の観測値を 観測値の置き場 へ書く共通部品。
 *
 * - 行の形・rank 規則は page-data-batch / fetch-chutairen-club-membership.mjs と揃える
 *   (value 降順・同値同順位・年ごとに rank を振る)。
 * - 本番 R2 への反映 (diff-push-r2) は呼び元が別途行う。ここはローカル書き出しのみ。
 * - `meta.recipe` は正典 buildRecipe (print-metric-recipe.ts 経由) で必ず焼く。焼かないと週次監査の
 *   レシピ整合 (検査 k) が config 変更後の古い値を検知できず、データ品質ゲートの残数に積まれる
 *   (2026-10-08 に書いた 21 件がこの状態だった)。config が無い metric は書かずに止める。
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PREF_NAMES, PREF_AREA_CODES } from "../../../../area/mirror/prefectures.cjs";

export const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
export { PREF_NAMES, PREF_AREA_CODES };
export const CODE_BY_NAME = Object.fromEntries(PREF_NAMES.map((n, i) => [n, PREF_AREA_CODES[i]]));

/** 「北海道」「青森」「東京」等の短縮表記を正式名へ。正式名はそのまま返す。 */
export function toFullPrefName(raw) {
  const s = String(raw).replace(/[\s　]/g, "");
  if (CODE_BY_NAME[s]) return s;
  const hit = PREF_NAMES.find((n) => n !== "北海道" && n.slice(0, -1) === s);
  return hit ?? null;
}

export async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (stats47 data-ingester)" } });
  if (!res.ok) throw new Error(`fetch failed: ${url} -> ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

export async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch failed: ${url} -> ${res.status}`);
  return res.json();
}

/** OS 一時領域に作業ディレクトリを作る (リポジトリに一時ファイルを置かない)。 */
export function makeWorkDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `${prefix}-`));
}

export function roundTo(value, decimals) {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/** 正典 buildRecipe(config) の結果を返す。config が無ければ例外 (書き出しを止める)。 */
export function resolveMetricRecipe(metricKey) {
  const helper = fileURLToPath(new URL("./print-metric-recipe.ts", import.meta.url));
  const raw = execFileSync(process.execPath, ["--import", "tsx", helper, metricKey], {
    cwd: PROJECT_ROOT,
    encoding: "utf8",
  });
  return JSON.parse(raw);
}

/** 指標定義の yearFormat (calendar / fiscal / plain / 未宣言)。config が無ければ例外 (書き出しを止める)。 */
export function resolveMetricYearFormat(metricKey) {
  const helper = fileURLToPath(new URL("./print-metric-year-format.ts", import.meta.url));
  const raw = execFileSync(process.execPath, ["--import", "tsx", helper, metricKey], {
    cwd: PROJECT_ROOT,
    encoding: "utf8",
  });
  return JSON.parse(raw).yearFormat;
}

/**
 * e-Stat 経由の指標と同じ「YYYY年」「YYYY年度」の表記を作る。data-refresh の検査は配信値の yearName を
 * `yearCode + 年/年度` と照合するので、年だけ (「2022」) にしない (MANUAL-METRIC-YEARNAME-01)。
 * @param {string|null|undefined} yearFormat
 * @returns {(y: string) => string}
 */
export function yearNameFor(yearFormat) {
  return yearFormat === "fiscal" ? (y) => `${y}年度` : (y) => `${y}年`;
}

/**
 * @param {{metricKey:string, unit:string, yearName?:(y:string)=>string, yearFormat?:string|null,
 *          rows:{areaName:string, yearCode:string, value:number}[], expectedAreas?:number,
 *          recipe?:{configHash:string}, outDir?:string}} p
 *   recipe / outDir / yearFormat はテスト用。省略時は正典から recipe と yearFormat を引き、`.local/r2/app/stats` へ書く。
 *   yearName を渡さなければ yearFormat から「YYYY年」「YYYY年度」を作る。
 */
export function writeStatsValues({
  metricKey,
  unit,
  rows,
  yearFormat,
  yearName = yearNameFor(yearFormat === undefined ? resolveMetricYearFormat(metricKey) : yearFormat),
  expectedAreas = 47,
  recipe = resolveMetricRecipe(metricKey),
  outDir = path.join(PROJECT_ROOT, ".local/r2/app/stats"),
}) {
  if (typeof recipe?.configHash !== "string" || !recipe.configHash) {
    throw new Error(`${metricKey}: recipe に configHash がありません`);
  }
  if (recipe.ops?.supplements?.length) {
    const years = recipe.ops.supplements.flatMap((s) => s.years).sort();
    console.warn(`⚠️ ${metricKey}: ${years.join("・")} 年は e-Stat の表から足した年で、この書き出しには入らない。R2 へ上げた後に data-refresh を metric=${metricKey} で流して足し直す`);
  }
  const byYear = new Map();
  for (const r of rows) {
    if (!CODE_BY_NAME[r.areaName]) throw new Error(`${metricKey}: 未知の都道府県 ${r.areaName}`);
    if (!Number.isFinite(r.value)) throw new Error(`${metricKey}: 非有限値 ${r.areaName} ${r.yearCode}`);
    if (!byYear.has(r.yearCode)) byYear.set(r.yearCode, []);
    byYear.get(r.yearCode).push(r);
  }
  const out = [];
  for (const year of [...byYear.keys()].sort()) {
    const list = byYear.get(year);
    if (new Set(list.map((r) => r.areaName)).size !== list.length) throw new Error(`${metricKey} ${year}: 県の重複`);
    const sorted = [...list].sort((a, b) => b.value - a.value);
    const rank = new Map();
    sorted.forEach((r, i) => {
      rank.set(r.areaName, i > 0 && r.value === sorted[i - 1].value ? rank.get(sorted[i - 1].areaName) : i + 1);
    });
    for (const name of PREF_NAMES) {
      const r = list.find((x) => x.areaName === name);
      if (!r) continue;
      out.push({
        areaCode: CODE_BY_NAME[name],
        areaName: name,
        yearCode: year,
        yearName: yearName(year),
        value: r.value,
        unit,
        rank: rank.get(name),
      });
    }
  }
  const years = [...byYear.keys()].sort();
  const areaCount = new Set(out.map((r) => r.areaCode)).size;
  const payload = {
    metricKey,
    entityKind: "prefecture",
    rows: out,
    meta: {
      rowCount: out.length,
      yearRange: [years[0], years[years.length - 1]],
      areaCount,
      generatedAt: new Date().toISOString(),
      recipe,
    },
  };
  const outPath = path.join(outDir, metricKey, "values.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);
  const latest = out.filter((r) => r.yearCode === years[years.length - 1]).sort((a, b) => a.rank - b.rank);
  console.log(
    `[write] ${metricKey}: ${out.length}行 / ${areaCount}県 / ${years.join(",")} / 最新年 1位 ${latest[0].areaName} ${latest[0].value} 最下位 ${latest[latest.length - 1].areaName} ${latest[latest.length - 1].value}`,
  );
  if (areaCount !== expectedAreas) console.warn(`[warn] ${metricKey}: ${areaCount}県 (期待 ${expectedAreas})`);
  return { outPath, out, latest };
}

export function assertClose(actual, expected, tol, label) {
  if (!(Math.abs(actual - expected) <= tol)) throw new Error(`検算失敗 ${label}: 実測 ${actual} / 期待 ${expected} (許容 ${tol})`);
}
