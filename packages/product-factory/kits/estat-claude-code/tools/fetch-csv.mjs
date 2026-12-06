// 統計表を取って CSV にする:
//   node tools/fetch-csv.mjs <統計表ID> [--cdCat01 コード] [--cdTime コード] [--cdArea コード,コード] [--lvArea 2] [--out output/名前.csv]
// 絞り込みの引数名とコードは tools/inspect.mjs の表示をそのまま使う。
// 出力は Excel で文字化けしない UTF-8 (BOM 付き) の CSV と、出典を書いた <名前>.source.json。
import fs from "node:fs";
import path from "node:path";
import { KIT_ROOT, PRELIMINARY, asArray, callEstat, csvCell, fail, parseArgs, sourceUrl, tableName } from "./estat.mjs";

const PAGE_SIZE = 100000;
const MAX_ROWS = 1000000;
const PREFECTURE_COUNT = 47;

const { positional, options } = parseArgs(process.argv.slice(2));
const id = positional[0];
if (!id) fail("統計表ID を指定してください。例: node tools/fetch-csv.mjs 0003448237 --cdTime 2023000000");
const out = path.resolve(options.out ?? path.join(KIT_ROOT, "output", `estat-${id}.csv`));
delete options.out;
const filters = Object.fromEntries(Object.entries(options).filter(([, v]) => v !== true).map(([k, v]) => [k, String(v)]));
const params = { statsDataId: id, metaGetFlg: "Y", cntGetFlg: "N", sectionHeaderFlg: "1", ...filters };

const values = [];
let classes = [];
let table;
let note = [];
let start = 1;
while (true) {
  const { root, empty } = await callEstat("getStatsData", { ...params, startPosition: String(start), limit: String(PAGE_SIZE) });
  if (empty) fail("条件に当たるデータがありませんでした。inspect で絞り込みのコードを確かめてください。");
  const sd = root.STATISTICAL_DATA;
  if (start === 1) {
    table = sd.TABLE_INF;
    classes = asArray(sd.CLASS_INF?.CLASS_OBJ);
    note = asArray(sd.DATA_INF.NOTE);
  }
  values.push(...asArray(sd.DATA_INF.VALUE));
  const next = sd.RESULT_INF?.NEXT_KEY;
  if (!next) break;
  if (values.length >= MAX_ROWS) fail(`${MAX_ROWS} 行を超えました。--cdTime や --cdCat01 で絞ってください。`);
  start = Number(next);
}

// コード → 名前 の対応表
const names = new Map(classes.map((c) => [c["@id"], new Map(asArray(c.CLASS).map((it) => [it["@code"], it]))]));
const dims = classes.map((c) => ({ id: c["@id"], name: c["@name"] }));
const header = [...dims.flatMap((d) => [`${d.name}コード`, d.name]), "単位", "値", "注記"];
const rows = values.map((v) => {
  const cells = dims.flatMap((d) => {
    const code = v[`@${d.id}`];
    return [code, names.get(d.id)?.get(code)?.["@name"] ?? ""];
  });
  const raw = v.$;
  const isNumber = raw !== "" && !Number.isNaN(Number(raw));
  return [...cells, v["@unit"] ?? "", isNumber ? raw : "", isNumber ? "" : raw];
});

const csv = "﻿" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, csv);

const title = typeof table.TITLE === "object" ? table.TITLE.$ : table.TITLE;
const spec = tableName(table);
const source = {
  出典: `政府統計の総合窓口(e-Stat)「${spec || table.STAT_NAME.$}」${title}`,
  集計名: spec,
  確定前の数字: PRELIMINARY.test(spec),
  統計表ID: id,
  政府統計名: table.STAT_NAME.$,
  作成機関: table.GOV_ORG?.$,
  調査年月: table.SURVEY_DATE,
  公開日: table.OPEN_DATE,
  取得日: localDate(new Date()),
  取得日時: new Date().toISOString(),
  取得条件: filters,
  取得URL_appId抜き: sourceUrl("getStatsData", { statsDataId: id, ...filters }),
  表のページ: `https://www.e-stat.go.jp/dbview?sid=${id}`,
  行数: rows.length,
  数値でない値の凡例: Object.fromEntries(note.map((n) => [n["@char"], n.$])),
};
fs.writeFileSync(out.replace(/\.csv$/i, "") + ".source.json", JSON.stringify(source, null, 2));

console.log(`${rows.length} 行を書き出しました: ${path.relative(process.cwd(), out)}`);
console.log(`出典: ${source.出典} (統計表ID ${id}、取得 ${source.取得日})`);
if (source.確定前の数字) console.log(`注意: 確定前の数字 (${spec}) です。確定値の表があればそちらを使い、使う場合は「速報値」と明記する。`);
const blanks = rows.filter((r) => r[r.length - 2] === "").length;
if (blanks) console.log(`注意: 数値でない値が ${blanks} 行あります (「注記」列と source.json の凡例を見る)。`);

// 都道府県の欠けを検査する (地域の分類がある表だけ)
const areaCodes = new Set(values.map((v) => v["@area"]).filter((c) => /^(0[1-9]|[1-3]\d|4[0-7])000$/.test(c ?? "")));
if (areaCodes.size > 0 && areaCodes.size !== PREFECTURE_COUNT) {
  console.log(`注意: 都道府県が ${areaCodes.size} 件しかありません (全県なら 47 件)。絞り込みを確かめてください。`);
} else if (areaCodes.size === PREFECTURE_COUNT) {
  console.log("都道府県: 47 件そろっています。");
}

// 答えに書く取得日は、パソコンの時刻での日付 (取得日時は世界標準時なので、日本の朝 9 時前は前日になる)
function localDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
