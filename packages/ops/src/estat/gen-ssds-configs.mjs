#!/usr/bin/env node
/**
 * SSDS クリーン候補 → metric config .ts を生成 (バッチ拡充)。
 * 各 spec: {statsDataId, cdCat01, key, title, unit, category, decimals, norm}
 * norm: "count"(人/世帯 → per_population+per_area) | "money"(→per_population) | "none"(率)
 *   公式の項目名が「…当たり」の # 項目は norm の指定に関わらず換算を付けない (lib/ssds-rate-name.mjs)。
 *
 * 安全弁: 既存 title と重複する spec は自動スキップ (validate:config の dup-title 回避)。
 * seoTitle/seoDescription は投入後にデータから生成するため出さない。
 *
 * 年の区切り (yearFormat) は固定で書かず、e-Stat の定義の控えから決める (packages/ops/src/estat/ssds-year-format.mjs)。
 * 2026-10-21 まで全指標に "fiscal" を固定で書いていて、国勢調査・犯罪統計などが「2020年度」と表示されていた。
 * 定義から決まらない spec は書かずに exit 1 で止まる (年度か暦年のどちらかへ倒さない)。そのときは調査の年の呼び方を
 * 一次資料で確かめて data/estat/ssds-year-format/decisions.json の surveyNaming に足してから、もう一度実行する。
 *
 *   node .claude/scripts/estat/gen-ssds-configs.mjs <batch.json>            書き出す
 *   node .claude/scripts/estat/gen-ssds-configs.mjs <batch.json> --dry-run  書かずに、書くはずの内容を標準出力へ出す
 *
 * 実行後: npm run build:registry --workspace=@stats47/data-configs で registry 再生成。
 */
import fs from "node:fs";
import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isOfficialRate } from "../../../data-configs/src/estat/ssds-rate-name.mjs";
import { findDuplicateTitleClash, judgeTitle, splitQualifier } from "./title-collision.mjs";
import { buildRules, decideYearFormat, indexDefinitions } from "./ssds-year-format.mjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const DIR = path.join(PROJECT_ROOT, datasetDir("metrics.definitions"));
const DRY_RUN = process.argv.includes("--dry-run");
const readDataset = (id) => JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, datasetPath(id)), "utf8"));
const definitionIndex = indexDefinitions(readDataset("estat.ssds-definitions"));
const yearFormatRules = buildRules(readDataset("estat.ssds-year-format-decisions"));

// 既存 key / title (衝突回避)
const rateNameCache = new Map();
const existKeys = new Set(), existMetrics = [];
for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith(".ts")) continue;
  const t = fs.readFileSync(path.join(DIR, f), "utf8");
  const k = t.match(/"key":\s*"([^"]+)"/); if (k) existKeys.add(k[1]);
  const ti = t.match(/"title":\s*"([^"]+)"/); if (!k || !ti) continue;
  const subtitle = t.match(/"subtitle":\s*"([^"]+)"/)?.[1] ?? null;
  const statsDataId = t.match(/"statsDataId":\s*"([^"]+)"/)?.[1], cdCat01 = t.match(/"cdCat01":\s*"([^"]+)"/)?.[1];
  existMetrics.push({ key: k[1], title: ti[1], subtitle, isRate: isOfficialRate(PROJECT_ROOT, { statsDataId, cdCat01 }, rateNameCache) });
}

// GONE キー (410対象)。isActive:true で被ると ranking-key-consistency test が fail するので除外。
const goneKeys = new Set();
try {
  const gone = readDataset("site.gone-ranking-keys");
  for (const row of gone.keys) goneKeys.add(row.key);
} catch { /* ファイル無しは無視 */ }

const COLOR = {
  agriculture: "interpolateGreens", population: "interpolateBlues",
  economy: "interpolatePurples", laborwage: "interpolateOranges",
  socialsecurity: "interpolateReds", landweather: "interpolateGreens",
  educationsports: "interpolateBlues", administrativefinancial: "interpolateBlues",
  safetyenvironment: "interpolateOranges", infrastructure: "interpolateBlues",
  commercial: "interpolatePurples", miningindustry: "interpolateOranges",
};

function camel(key) {
  return key.split("-").map((p, i) => (i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1))).join("");
}

function normOptions(norm, unit) {
  if (norm === "count") return [
    { denominator: { kind: "population", per: 100000 }, unit: `${unit}/10万人`, decimalPlaces: 1 },
    { denominator: { kind: "area", per: 100 }, unit: `${unit}/100km²`, decimalPlaces: 2 },
  ];
  if (norm === "money") return [
    { denominator: { kind: "population", per: 1 }, unit: `${unit}/人`, decimalPlaces: 2 },
  ];
  return [];
}

/** 末尾の括弧を subtitle に分離。title=基底 / subtitle=区別子 (redundant 回避) */
function splitTitle(full) {
  const { base, qualifier } = splitQualifier(full);
  return { title: base, subtitle: qualifier };
}

/** 県表の統計表 ID から市区町村表の ID を引く。packages/data-configs/src/ssds/entity-source.ts の prefToCityStatsDataId と同じ規則 (TS なのでここに写す)。市区町村表が無い CC (12・13 など) は null */
export function cityTableId(prefId) {
  if (/^000002(02|03)\d{2}$/.test(prefId)) return prefId;
  const m = /^0000010([12])(\d{2})$/.exec(prefId);
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 11) return null;
  return `0000020${m[1] === "1" ? "2" : "3"}${m[2]}`;
}

/** 項目名の先頭のコード接頭辞 (#A03503_) を落とす。city-source.ts の stripCatCodePrefix と同じ */
const stripCatCodePrefix = (name) => name.replace(/^#?[A-Za-z0-9]+_/, "").trim();

/**
 * 市区町村表に、県表の cdCat01 と同じ項目名の項目が 1 件だけあるか。
 * 取り込み側 (resolveCat01ByName) と同じく、接頭辞を落とした名前の完全一致だけを採る。
 * @param {{statsDataId: string, cdCat01: string}} s
 * @param {(id: string) => ({code: string, name: string}[] | null)} readMembers 統計表 ID → cat01 の全項目 (控えが無い・全件でないなら null)
 * @returns {{city: boolean, reason?: string}} city=false のとき、理由が控えの欠落なら reason を付ける (表が無い・名前が無いのは仕様どおりなので付けない)
 */
export function judgeCity(s, readMembers) {
  const cityId = cityTableId(s.statsDataId);
  if (!cityId) return { city: false };
  const pref = readMembers(s.statsDataId)?.find((m) => m.code === s.cdCat01);
  if (!pref) return { city: false, reason: `県表 ${s.statsDataId} の控えに ${s.cdCat01} が読めない` };
  const cityMembers = readMembers(cityId);
  if (!cityMembers) return { city: false, reason: `市区町村表 ${cityId} の控えが無い・読めない` };
  const want = stripCatCodePrefix(pref.name);
  const hits = want ? cityMembers.filter((m) => stripCatCodePrefix(m.name) === want) : [];
  return { city: hits.length === 1 };
}

const memberCache = new Map();
/** data/estat/meta/<id>.json の cat01 項目。全件そろっていない (valueCount ≠ 件数) 控えは null */
function readCat01Members(id) {
  if (memberCache.has(id)) return memberCache.get(id);
  let out = null;
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, datasetDir("estat.meta"), `${id}.json`), "utf8"));
    const dim = meta.dimensions?.find((d) => d.id === "cat01");
    if (dim && Array.isArray(dim.sampleValues) && dim.sampleValues.length === dim.valueCount) out = dim.sampleValues;
  } catch { /* 無い・壊れている → null */ }
  memberCache.set(id, out);
  return out;
}

function emit(s, title, subtitle, yearFormat) {
  const ident = camel(s.key);
  // 公式の項目名が「…当たり」の率は算式で割り終えている。spec が count / money でも換算を重ねない
  const norm = isOfficialRate(PROJECT_ROOT, s, rateNameCache) ? [] : normOptions(s.norm, s.unit);
  const cityJudge = judgeCity(s, readCat01Members);
  if (cityJudge.reason) console.error(`  ! ${s.key}: ${cityJudge.reason}ので entities は prefecture だけにした`);
  const cfg = {
    isActive: true,
    key: s.key, title, ...(subtitle ? { subtitle } : {}), unit: s.unit, category: s.category,
    source: { kind: "estat", statsDataId: s.statsDataId, cdCat01: s.cdCat01,
      displayName: "社会・人口統計体系", url: "https://www.stat.go.jp/data/ssds/index.htm" },
    entities: cityJudge.city ? ["prefecture", "city"] : ["prefecture"],
    years: "all",
    yearFormat,
    visualization: { colorScheme: COLOR[s.category] || "interpolateBlues", colorSchemeType: "sequential",  },
    display: { conversionFactor: 1, decimalPlaces: s.decimals ?? 0 },
    calculation: { isCalculated: false, normalizationOptions: norm },
  };
  const cfgText = JSON.stringify(cfg, null, 2).replace('"visualization": {', '"visualization": {\n    ...DEFAULT_METRIC_PRESENTATION,');
  const bodyStr = `import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";\nimport type { MetricConfig } from "../../packages/data-configs/src/types";\n\nexport const ${ident}: MetricConfig = ${cfgText};\n`;
  if (DRY_RUN) console.log(`--- ${s.key}.ts ---\n${bodyStr}`);
  else fs.writeFileSync(path.join(DIR, `${s.key}.ts`), bodyStr);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

export function main() {
const BATCH = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
let written = 0, skipped = [];
const undecided = [];
// 同じ束の中で題名と区別子が同じ spec は、既存の定義との照合では見つからないのでここで止める
const seenInBatch = new Set();
for (const s of BATCH) {
  // spec に subtitle 明示があれば優先、無ければ title の末尾括弧から自動分離
  const sp = s.subtitle ? { title: s.title, subtitle: s.subtitle } : splitTitle(s.title);
  if (existKeys.has(s.key) || goneKeys.has(s.key)) {
    skipped.push(goneKeys.has(s.key) ? `${s.key}(GONE)` : `${s.key}(key)`); continue;
  }
  // 同名の相手が公式の率だけなら総数として残す。それ以外の同名は重複として止める (キューと同じ判定)
  const verdict = judgeTitle(s.title, existMetrics);
  const sameTotal = existMetrics.some((m) => m.title === s.title && !m.isRate);
  if ("against" in verdict) {
    if (!sp.subtitle || sameTotal) { skipped.push(`${s.key}(dup-title: ${verdict.against.join("/")})`); continue; }
  } else sp.subtitle ??= verdict.subtitle;
  // 既存に区別子の無い同名があると、生成後の validate:config が dup-title (error) で落ちる。先に止めて、足す相手を示す
  const clash = findDuplicateTitleClash(sp.title, sp.subtitle, existMetrics);
  if (clash.unqualified.length) {
    skipped.push(`${s.key}(dup-title: 既存 ${clash.unqualified.join("/")} に区別子が要る)`); continue;
  }
  const label = `${sp.title}|${sp.subtitle ?? ""}`;
  if (seenInBatch.has(label)) { skipped.push(`${s.key}(dup-title: 同じ束の中に同名)`); continue; }
  seenInBatch.add(label);
  const decision = decideYearFormat({ statsDataId: s.statsDataId, cdCat01: s.cdCat01 }, definitionIndex, yearFormatRules);
  if (!decision.yearFormat) { undecided.push(`${s.key} (${s.cdCat01}): ${decision.reason}`); continue; }
  emit(s, sp.title, sp.subtitle, decision.yearFormat); written++;
  console.log(`  + ${s.key}  (${sp.title}${sp.subtitle ? " / " + sp.subtitle : ""})  [${decision.yearFormat}]`);
}
console.log(`\n${DRY_RUN ? "生成 (dry-run・書いていない)" : "生成"}: ${written} / スキップ: ${skipped.length} ${skipped.join(",")}`);
if (undecided.length > 0) {
  console.error(`\n年の区切り (yearFormat) が定義から決まらないので書かなかった: ${undecided.length} 件`);
  for (const line of undecided) console.error(`  ✗ ${line}`);
  console.error(`調査の年の呼び方を一次資料で確かめて ${datasetPath("estat.ssds-year-format-decisions")} の surveyNaming (市区町村の指標は cityIndicators) に足してから、もう一度実行する`);
  process.exitCode = 1;
}
}
