// e-Stat の一般の表と小地域の表の全件を、採否の台帳 (estat.table-decisions) の規則で区分する。
//   npm run estat:tables -- --work <dir> --fetch   # 全件の一覧と、地域の軸の確認に要るメタ情報を取得する (途中から再開できる)
//   npm run estat:tables -- --work <dir>           # 区分し、台帳の件数・規則とのずれを報告する (ずれがあれば exit 1)
//   npm run estat:tables -- --work <dir> --write   # 件数を台帳へ書く。判断 (rules・tables・smallArea の採否) は人が書く
import fs from "node:fs";
import path from "node:path";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { fetchMetaInfo, listAllTables } from "../../../packages/ops/src/estat/catalog-api.mjs";
import { CLASS_REASONS, classifyTables, matchRule, smallAreaBundle } from "../../../packages/ops/src/estat/table-classification.mjs";
import { readTableDecisionRows } from "../../../packages/ops/src/estat/table-decision-rows.mjs";
import { asArray, summarizeMeta } from "../../../packages/estat-api/src/catalog/normalize.mjs";

/** getStatsList の searchKind。1 が一般の表、2 が小地域・地域メッシュ */
const SMALL_AREA_KIND = "2";
const FETCH_WORKERS = 5;
const METRICS_DIR = datasetDir("metrics.definitions");
const PROBE = /北海道|青森|東京|大阪|沖縄/;
const args = process.argv.slice(2);
const work = args[args.indexOf("--work") + 1];
if (!args.includes("--work") || !work) throw new Error("--work <dir> を指定してください");
const listFile = path.join(work, "tables.json");
const metaFile = path.join(work, "meta.ndjson");
const ledgerFile = datasetPath("estat.table-decisions");
const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));

const text = (node) => (node && typeof node === "object" ? String(node.$ ?? "") : String(node ?? ""));
const toRow = (raw) => ({
  id: raw["@id"], code: raw.STAT_NAME["@code"], stat: text(raw.STAT_NAME), sn: text(raw.STATISTICS_NAME), t: text(raw.TITLE),
  sd: raw.SURVEY_DATE, up: raw.UPDATED_DATE,
});
// 一覧は同じ表を複数回返すことがある (2026-12-24: 239,172 行・227,329 表)
const uniqueRows = (raws) => [...new Map(raws.map((raw) => [raw["@id"], toRow(raw)])).values()];
const namedAxes = (json) => asArray(json.GET_META_INFO.METADATA_INF.CLASS_INF.CLASS_OBJ).flatMap((axis) => {
  const names = asArray(axis.CLASS).map((c) => c["@name"]);
  const hits = names.filter((name) => PROBE.test(name)).length;
  return hits >= 3 ? [[axis["@id"], axis["@name"], names.length, hits]] : [];
});

function readMeta() {
  if (!fs.existsSync(metaFile)) return new Map();
  return new Map(fs.readFileSync(metaFile, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)).filter((m) => !m.err).map((m) => [m.id, m]));
}
function classify(rows) {
  const usedIds = new Set();
  for (const file of fs.readdirSync(METRICS_DIR)) {
    if (!file.endsWith(".ts")) continue;
    for (const m of fs.readFileSync(path.join(METRICS_DIR, file), "utf8").matchAll(/["'](\d{10})["']/g)) usedIds.add(m[1]);
  }
  return classifyTables({ rows, metaById: readMeta(), usedIds, decidedIds: new Set(readTableDecisionRows().map((t) => t.statsDataId)) });
}

if (args.includes("--fetch")) {
  fs.mkdirSync(work, { recursive: true });
  const normal = await listAllTables(null);
  const small = await listAllTables(null, { searchKind: SMALL_AREA_KIND });
  fs.writeFileSync(listFile, JSON.stringify({ normal: uniqueRows(normal.rows), small: uniqueRows(small.rows) }));
}
const { normal, small } = JSON.parse(fs.readFileSync(listFile, "utf8"));
let result = classify(normal);
if (args.includes("--fetch")) {
  const queue = normal.filter((row) => result.get(row.id).class === "unverified").map((row) => row.id);
  console.log(`メタ情報を取得: ${queue.length} 表`);
  await Promise.all(Array.from({ length: FETCH_WORKERS }, async () => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      const line = await fetchMetaInfo(id).then((json) => ({ id, ...summarizeMeta(json), named: namedAxes(json) }), (error) => ({ id, err: String(error.message) }));
      fs.appendFileSync(metaFile, `${JSON.stringify(line)}\n`);
    }
  }));
  result = classify(normal);
}

const byId = new Map(normal.map((row) => [row.id, row]));
const count = (list, key) => list.reduce((acc, item) => acc.set(key(item), (acc.get(key(item)) ?? 0) + 1), new Map());
const classCounts = count([...result.values()], (v) => v.class);
const problems = [];
const RULES = { comparable: ledger.rules, "comparable-old": ledger.oldRules };
const ruleCounts = Object.fromEntries(Object.entries(RULES).map(([cls, rules]) => [cls, rules.map(() => 0)]));
const unmatched = [];
for (const [id, { class: cls }] of result) {
  if (!RULES[cls]) continue;
  const index = matchRule(RULES[cls], byId.get(id));
  if (index < 0) unmatched.push(id);
  else ruleCounts[cls][index] += 1;
}
if (unmatched.length > 0) {
  problems.push(`規則に当たらない比較可能な表 ${unmatched.length} 件`);
  fs.writeFileSync(path.join(work, "unmatched.json"), JSON.stringify(unmatched.map((id) => byId.get(id)), null, 1));
}
for (const [cls, rules] of Object.entries(RULES)) {
  rules.forEach((rule, i) => { if (ruleCounts[cls][i] === 0) problems.push(`どの表にも当たらない規則 (${cls}): ${rule.statCode} ${rule.match ?? "(全部)"}`); });
}
const bundleKey = (b) => `${b.statCode}/${b.year}/${b.grid}`;
const smallCounts = count(small, (row) => bundleKey(smallAreaBundle(row)));
const decidedBundles = new Map(ledger.smallArea.map((b) => [bundleKey(b), b]));
for (const key of smallCounts.keys()) if (!decidedBundles.has(key)) problems.push(`採否の無い小地域の束: ${key}`);
for (const key of decidedBundles.keys()) if (!smallCounts.has(key)) problems.push(`実物に無い小地域の束: ${key}`);
const fileCodes = [...ledger.files.classes.flatMap((c) => c.statCodes), ...ledger.files.surveys.map((s) => s.statCode)];
if (fileCodes.length !== ledger.files.population || new Set(fileCodes).size !== fileCodes.length) problems.push(`ファイル提供の調査 ${ledger.files.population} 件に、漏れか重複がある (${fileCodes.length} 件)`);
if ((classCounts.get("unverified") ?? 0) > 0) problems.push(`地域の軸を確かめていない表 ${classCounts.get("unverified")} 件`);

const next = {
  ...ledger,
  population: { ...ledger.population, normal: normal.length, smallArea: small.length },
  classes: Object.keys(CLASS_REASONS).filter((c) => classCounts.has(c)).map((c) => ({ class: c, count: classCounts.get(c), reason: CLASS_REASONS[c] })),
  rules: ledger.rules.map((rule, i) => ({ ...rule, count: ruleCounts.comparable[i] })),
  oldRules: ledger.oldRules.map((rule, i) => ({ ...rule, count: ruleCounts["comparable-old"][i] })),
  smallArea: ledger.smallArea.map((b) => ({ ...b, count: smallCounts.get(bundleKey(b)) ?? 0 })),
};
if (args.includes("--write")) fs.writeFileSync(ledgerFile, `${JSON.stringify(next, null, 2)}\n`);
else if (JSON.stringify(next) !== JSON.stringify(ledger)) problems.push("台帳の件数が実物と違う (--write で更新)");
console.log(Object.fromEntries(classCounts), `規則 ${ledger.rules.length}+${ledger.oldRules.length}・小地域の束 ${smallCounts.size}`);
for (const problem of problems) console.error(`✗ ${problem}`);
process.exitCode = problems.length > 0 ? 1 : 0;
