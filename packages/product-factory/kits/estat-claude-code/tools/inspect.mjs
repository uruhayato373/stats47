// 統計表の構造を見る: node tools/inspect.mjs <統計表ID> [--show 10]
// 分類 (表章項目・分類・地域・時間) ごとに、コードと名前の先頭を表示し、全体を output/meta-<ID>.json に保存する。
import fs from "node:fs";
import path from "node:path";
import { KIT_ROOT, PRELIMINARY, asArray, callEstat, fail, parseArgs, tableName } from "./estat.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const id = positional[0];
if (!id) fail("統計表ID を指定してください。例: node tools/inspect.mjs 0003448237");
const show = Number(options.show ?? 10);

const { root, empty } = await callEstat("getMetaInfo", { statsDataId: id });
if (empty) fail(`統計表ID ${id} は見つかりませんでした。`);
const table = root.METADATA_INF.TABLE_INF;
const title = typeof table.TITLE === "object" ? table.TITLE.$ : table.TITLE;
console.log(`統計名: ${table.STAT_NAME.$}`);
console.log(`集計名: ${tableName(table)}`);
console.log(`表題: ${title}`);
if (PRELIMINARY.test(tableName(table))) console.log("注意: 確定前の数字 (速報・概数など) の表です。確定値の表があればそちらを使う。");
console.log(`調査年月: ${String(table.SURVEY_DATE) === "0" ? "複数年" : table.SURVEY_DATE} / 公開日: ${table.OPEN_DATE}`);

const classes = asArray(root.METADATA_INF.CLASS_INF.CLASS_OBJ);
for (const c of classes) {
  const items = asArray(c.CLASS);
  console.log(`\n[${c["@id"]}] ${c["@name"]} — ${items.length} 件 (引数名: --${paramName(c["@id"])})`);
  for (const it of items.slice(0, show)) {
    console.log(`  ${it["@code"]}\t${it["@name"]}${it["@unit"] ? `\t単位: ${it["@unit"]}` : ""}${it["@level"] ? `\t階層: ${it["@level"]}` : ""}`);
  }
  if (items.length > show) console.log(`  … ほか ${items.length - show} 件 (全件は保存した JSON を見る)`);
}

const out = path.join(KIT_ROOT, "output", `meta-${id}.json`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(root.METADATA_INF, null, 2));
console.log(`\n全件を保存しました: ${path.relative(process.cwd(), out)}`);

function paramName(classId) {
  if (classId === "tab") return "cdTab";
  if (classId === "area") return "cdArea";
  if (classId === "time") return "cdTime";
  return `cd${classId[0].toUpperCase()}${classId.slice(1)}`;
}
