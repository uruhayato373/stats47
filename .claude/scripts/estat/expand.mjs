#!/usr/bin/env node
// e-Stat のデータベースの表のうち、採否の台帳 (estat.table-decisions) で pending の規則を、指標の定義にするための道具。
// 判断 (どの項目を、どんな題で指標にするか) は人か agent が spec の JSON に書き、ここは取得・試し計算・書き出しだけを行う。
//
//   npm run estat:expand -- worklist --work <dir>          pending の規則を作業の単位にし、調査ごとの表の一覧を取る
//   npm run estat:expand -- tables <単位> --work <dir>      単位に当たる表 (番号・年・題。公開中の指標が使う表には * を付ける)
//   npm run estat:expand -- meta <表番号...> --work <dir>   表の軸と項目 (地域の軸は件数と先頭だけ)
//   npm run estat:expand -- try <spec.json>                 spec の指標を取り込みと同じ計算で試す (R2 には書かない)
//   npm run estat:expand -- gen <spec.json>                 spec の指標を data/metrics/ に書く (既にあるキーは止める)
//
// spec: { unit, metrics: [新しい指標の定義 (configFromSpec が足す決まった部分は書かない)],
//         edits: [{ key, set: { 既存の指標で置き換える項目 (entities・citySource・years・supplementalSources など) } }] }
// 外してよい理由は .claude/rules/estat-api.md「展開の採否」の 3 つだけ。
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { fetchMetaInfo, getAppId, sleep } from "../../../packages/ops/src/estat/catalog-api.mjs";
import { readJson } from "../../../packages/ops/src/shared/node-io.mjs";
import { R2_PUBLIC_ORIGIN } from "../../../packages/r2-storage/mirror/r2-keys.mjs";

const require = createRequire(import.meta.url);
const { require: tsRequire } = require("tsx/cjs/api");
const [command, ...rest] = process.argv.slice(2);
const flag = (name) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : null);
const work = flag("--work");
const positional = rest.filter((a, i) => !a.startsWith("--") && rest[i - 1] !== "--work");
const METRICS_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..", datasetDir("metrics.definitions"));
const asArray = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const text = (node) => (node && typeof node === "object" ? String(node.$ ?? "") : String(node ?? ""));
const MAX_KEY_LENGTH = 80;
const camel = (key) => key.split("-").map((p, i) => (i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1))).join("");

/** spec の 1 件を MetricConfig にする。agent が書かなくてよい決まった部分だけを足す */
export function configFromSpec(m) {
  const source = m.source.kind === "estat" && !m.source.url ? { ...m.source, url: `https://www.e-stat.go.jp/dbview?sid=${m.source.statsDataId}` } : m.source;
  return {
    ...m,
    source,
    denominator: m.denominator ?? "none",
    visualization: { colorScheme: "interpolateBlues", colorSchemeType: "sequential", ...(m.visualization ?? {}) },
    display: { conversionFactor: 1, decimalPlaces: 0, ...(m.display ?? {}) },
    calculation: m.calculation ?? { isCalculated: false },
    isActive: m.isActive ?? true,
  };
}

/**
 * 既存の指標に set を当てる。補完の出典と年の一覧だけは置き換えずに足し合わせる: spec は書いた時点の定義を元にしているので、
 * 別の単位が同じ指標に足した出典と年を、後から書き出した spec が消してしまう (2027-01-02 に工業統計と経済センサスの単位で発生)
 */
function mergeEdit(current, set) {
  const merged = { ...current, ...set };
  if (set.supplementalSources && current.supplementalSources) {
    // 同じ表・同じ座標の出典は 1 つにまとめ、年だけを足し合わせる (年の違う 2 つに分けると同じ年を二重に読む)
    const bySource = new Map();
    for (const { years, ...source } of [...current.supplementalSources, ...set.supplementalSources]) {
      const key = JSON.stringify(source);
      const prev = bySource.get(key);
      bySource.set(key, { ...source, ...(years || prev?.years ? { years: [...new Set([...(prev?.years ?? []), ...(years ?? [])])].sort((a, b) => a - b) } : {}) });
    }
    merged.supplementalSources = [...bySource.values()];
  }
  if (Array.isArray(set.years?.years) && Array.isArray(current.years?.years)) {
    merged.years = { ...set.years, years: [...new Set([...current.years.years, ...set.years.years])].sort((a, b) => a - b) };
  }
  return merged;
}

function allRules() {
  const ledger = readJson(datasetPath("estat.table-decisions"));
  return ["rules", "oldRules"].flatMap((section) => ledger[section].map((rule, index) => ({ id: `${section}-${index}`, section, ...rule })));
}
const units = () => allRules().filter((rule) => rule.decision === "pending");
/** 表の年。台帳の区分と同じく 2020 年より前を oldRules の対象とする (同じ題の新しい回があるかは見ない近似) */
const sectionOf = (row) => (Number(String(row.sd).slice(0, 4)) >= 2020 ? "rules" : "oldRules");

async function listTables(statCode) {
  const file = path.join(work, "list", `${statCode}.json`);
  if (fs.existsSync(file)) return readJson(file);
  const { createEstatRequestClient } = tsRequire("../../../packages/estat-api/src/ingest.ts", import.meta.url);
  const request = createEstatRequestClient({ appId: getAppId(), fetch: globalThis.fetch });
  const rows = [];
  for (let start = 1; start; ) {
    const root = (await request("GET_STATS_LIST", { lang: "J", statsCode: statCode, limit: 10000, startPosition: start }))?.GET_STATS_LIST;
    if (Number(root?.RESULT?.STATUS) === 1) break;
    if (Number(root?.RESULT?.STATUS) !== 0) throw new Error(`${statCode}: getStatsList が失敗`);
    rows.push(...asArray(root.DATALIST_INF.TABLE_INF).map((raw) => ({ id: raw["@id"], sn: text(raw.STATISTICS_NAME), t: text(raw.TITLE), sd: raw.SURVEY_DATE, up: raw.UPDATED_DATE })));
    start = Number(root.DATALIST_INF.RESULT_INF?.NEXT_KEY ?? 0);
    await sleep(300);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(rows));
  return rows;
}

function usedIds() {
  const used = new Set();
  for (const name of fs.readdirSync(METRICS_DIR)) {
    if (!name.endsWith(".ts")) continue;
    for (const m of fs.readFileSync(path.join(METRICS_DIR, name), "utf8").matchAll(/"statsDataId": "(\d{10})"/g)) used.add(m[1]);
  }
  return used;
}

/** 単位に当たる表。同じ調査・同じ区分の規則 (採否を問わず) を上から当て、最初に合った規則が持つ (match の無い規則は残り全部) */
async function tablesOf(unit) {
  const rows = await listTables(unit.statCode);
  const live = allRules().filter((u) => u.statCode === unit.statCode && u.section === unit.section);
  const siblings = live.some((u) => u.id === unit.id) ? live : [...live, unit];
  const owner = (row) => siblings.find((u) => !u.match || new RegExp(u.match).test(`${row.sn} ${row.t}`));
  return rows.filter((row) => sectionOf(row) === unit.section && owner(row)?.id === unit.id);
}

async function metaOf(id) {
  const file = path.join(work, "meta", `${id}.json`);
  if (fs.existsSync(file)) return readJson(file);
  const json = await fetchMetaInfo(id);
  const table = json.GET_META_INFO.METADATA_INF.TABLE_INF;
  const axes = asArray(json.GET_META_INFO.METADATA_INF.CLASS_INF.CLASS_OBJ).map((axis) => ({
    id: axis["@id"], name: axis["@name"],
    items: asArray(axis.CLASS).map((c) => ({ code: c["@code"], name: c["@name"], ...(c["@unit"] ? { unit: c["@unit"] } : {}), ...(c["@level"] ? { level: c["@level"] } : {}) })),
  }));
  const meta = { id, stat: text(table.STAT_NAME), sn: text(table.STATISTICS_NAME), title: text(table.TITLE), sd: table.SURVEY_DATE, axes };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(meta));
  return meta;
}

if (["worklist", "tables", "meta"].includes(command) && !work) throw new Error("--work <dir> を指定してください");

if (command === "worklist") {
  const list = units();
  for (const code of new Set(list.map((u) => u.statCode))) await listTables(code);
  const used = usedIds();
  const out = [];
  for (const unit of list) {
    const tables = await tablesOf(unit);
    out.push({ id: unit.id, statCode: unit.statCode, statName: unit.statName, match: unit.match ?? null, ledgerCount: unit.count, tables: tables.length, unused: tables.filter((t) => !used.has(t.id)).length, reason: unit.reason });
  }
  fs.writeFileSync(path.join(work, "units.json"), JSON.stringify(out, null, 1));
  console.log(`単位 ${out.length}・表 ${out.reduce((a, u) => a + u.tables, 0)} (公開中の指標が使っていない表 ${out.reduce((a, u) => a + u.unused, 0)})`);
} else if (command === "tables") {
  // 単位の番号は台帳の規則の並び順なので、規則が増減するとずれる。worklist が書いた一覧の調査コードと題の条件で、いまの規則を引く
  const listed = fs.existsSync(path.join(work, "units.json")) ? readJson(path.join(work, "units.json")).find((u) => u.id === positional[0]) : null;
  const section = positional[0].split("-")[0];
  // 表がすべて指標になった規則は台帳から消える。やり直しで引けるよう、そのときは一覧の条件をそのまま使う
  const unit = listed
    ? allRules().find((u) => u.section === section && u.statCode === listed.statCode && (u.match ?? null) === listed.match)
      ?? { ...listed, id: positional[0], section, match: listed.match ?? undefined }
    : units().find((u) => u.id === positional[0]);
  if (!unit) throw new Error(`単位が無い: ${positional[0]}`);
  const used = usedIds();
  console.log(`# ${positional[0]} ${unit.statCode} ${unit.statName} match=${unit.match ?? "(残り全部)"}\n# 以前の理由: ${unit.reason}`);
  for (const row of await tablesOf(unit)) console.log([used.has(row.id) ? "*" : " ", row.id, String(row.sd).slice(0, 6), row.sn, row.t].join("\t"));
} else if (command === "meta") {
  for (const id of positional) {
    const meta = await metaOf(id);
    console.log(`## ${meta.id} ${meta.stat} / ${meta.sn} / ${meta.title} (${meta.sd})`);
    for (const axis of meta.axes) {
      const wide = axis.id === "area" || axis.id === "time" || axis.items.length > 80;
      const shown = wide ? axis.items.slice(0, 12) : axis.items;
      console.log(`- ${axis.id} ${axis.name} [${axis.items.length}] ${shown.map((i) => `${i.code}=${i.name}${i.unit ? `(${i.unit})` : ""}`).join(" | ")}${wide ? " | …" : ""}`);
    }
  }
} else if (command === "try" || command === "gen") {
  const spec = readJson(positional[0]);
  const fileOf = (key) => path.join(METRICS_DIR, `${key}.ts`);
  const added = (spec.metrics ?? []).map(configFromSpec);
  // 既存の指標の書き換え。定義を読み、set の項目だけを置き換える
  const edited = (spec.edits ?? []).map(({ key, set }) => {
    if (!fs.existsSync(fileOf(key))) throw new Error(`edits: 指標が無い: ${key}`);
    const current = Object.values(tsRequire(fileOf(key), import.meta.url)).find((v) => v && typeof v === "object" && v.key === key);
    return mergeEdit(current, set);
  });
  const keys = [...added, ...edited].map((c) => c.key);
  if (new Set(keys).size !== keys.length) throw new Error("spec の中でキーが重なっている");
  // キーは URL と変数名になる。数字で始まると変数名にならず、長いと URL が読めない
  const malformed = added.map((c) => c.key).filter((key) => !/^[a-z][a-z0-9-]*$/.test(key) || key.length > MAX_KEY_LENGTH);
  if (malformed.length > 0) throw new Error(`キーは英小文字で始まる英小文字・数字・ハイフンで ${MAX_KEY_LENGTH} 字以内: ${malformed.join(", ")}`);
  const existing = added.map((c) => c.key).filter((key) => fs.existsSync(fileOf(key)));
  if (existing.length > 0) throw new Error(`既にあるキー (metrics でなく edits に書く): ${existing.join(", ")}`);
  if (command === "try") {
    process.env.R2_PUBLIC_FETCH_URL ??= R2_PUBLIC_ORIGIN;
    const { processOne } = tsRequire("../../../packages/data-configs/src/ingest/process-one.ts", import.meta.url);
    const queue = [...added, ...edited];
    let failed = 0;
    // e-Stat への同時接続は全体で 10〜16 本まで。分業で何本も同時に走るので 1 本ずつ試す
    await Promise.all(Array.from({ length: 1 }, async () => {
      for (let config = queue.shift(); config; config = queue.shift()) {
        const result = await processOne(config, getAppId(), true).catch((error) => ({ key: config.key, ok: false, status: "error", message: String(error.message) }));
        if (!result.ok) failed += 1;
        console.log(`${result.ok ? "OK" : "NG"}\t${result.key}\t${result.status ?? ""}\t${String(result.message ?? "").slice(0, 400)}`);
      }
    }));
    console.log(`試した指標 ${keys.length}・NG ${failed}`);
    process.exitCode = failed > 0 ? 1 : 0;
  } else {
    const { DEFAULT_METRIC_PRESENTATION } = tsRequire(path.join(METRICS_DIR, "defaults/presentation.ts"), import.meta.url);
    for (const config of [...added, ...edited]) {
      // 既定の表示設定は spread で書くので、同じ値の項目は書き出さない
      const visualization = Object.fromEntries(Object.entries(config.visualization).filter(([k, v]) => JSON.stringify(DEFAULT_METRIC_PRESENTATION[k]) !== JSON.stringify(v)));
      const body = JSON.stringify({ ...config, visualization }, null, 2).replace('"visualization": {', '"visualization": {\n    ...DEFAULT_METRIC_PRESENTATION,');
      fs.writeFileSync(fileOf(config.key),
        `import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";\nimport type { MetricConfig } from "../../packages/data-configs/src/types";\n\nexport const ${camel(config.key)}: MetricConfig = ${body};\n`);
    }
    console.log(`書いた指標 新規 ${added.length}・書き換え ${edited.length}`);
  }
} else {
  throw new Error("worklist / tables / meta / try / gen のどれかを指定してください");
}
