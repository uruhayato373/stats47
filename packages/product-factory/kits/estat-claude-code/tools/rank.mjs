// CSV を値の大きい順に並べる: node tools/rank.mjs <CSVのパス> [--top 10] [--bottom 5] [--asc] [--focus 島根県 --around 3]
// --focus を付けると、その地域と前後 --around 件 (既定 3) を出す (途中の順位を数えさせないため)。
// tools/fetch-csv.mjs が書いた CSV を読む。都道府県 (5 桁コード) の列を自動で見つける。
// 全国 (00000) は順位に入れず、参考として最後に出す。同じ値は同じ順位にする。1 位と最下位の比も計算して出す (暗算させないため)。
import fs from "node:fs";
import { fail, parseArgs } from "./estat.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const file = positional[0];
if (!file || !fs.existsSync(file)) fail("CSV のパスを指定してください。例: node tools/rank.mjs output/population-2020.csv --top 10 --bottom 5");
const lines = fs.readFileSync(file, "utf8").replace(/^﻿/, "").trim().split(/\r?\n/).map(parseLine);
const [header, ...rows] = lines;
const valueCol = header.indexOf("値");
const unitCol = header.indexOf("単位");
const codeCol = header.findIndex((h, i) => h.endsWith("コード") && rows.every((r) => /^\d{5}$/.test(r[i])));
if (valueCol < 0 || codeCol < 0) fail("「値」列か地域コードの列が見つかりません。tools/fetch-csv.mjs が書いた CSV を指定してください。");
const keys = new Set(rows.map((r) => r[codeCol]));
if (keys.size !== rows.length) fail(`地域が重複しています (${rows.length} 行に ${keys.size} 地域)。年・男女などを 1 つに絞って取り直してください。`);

const NATIONAL_CODE = "00000";
const national = rows.find((r) => r[codeCol] === NATIONAL_CODE);
const regional = rows.filter((r) => r[codeCol] !== NATIONAL_CODE);
const items = regional.filter((r) => r[valueCol] !== "").map((r) => ({ name: r[codeCol + 1], value: Number(r[valueCol]) }));
const skipped = regional.length - items.length;
const dir = options.asc ? 1 : -1;
items.sort((a, b) => dir * (a.value - b.value));
items.forEach((it, i) => { it.rank = i > 0 && it.value === items[i - 1].value ? items[i - 1].rank : i + 1; });

const top = Number(options.top ?? 10);
const bottom = Number(options.bottom ?? 5);
const unit = rows[0][unitCol] ?? "";
console.log(`順位\t地域\t値 (${unit})`);
let shown = items.length <= top + bottom ? items : [...items.slice(0, top), null, ...items.slice(-bottom)];
if (options.focus) {
  const at = items.findIndex((it) => it.name === options.focus);
  if (at < 0) fail(`「${options.focus}」が CSV にありません (数値でない値で除かれた可能性もある)。地域の名前を CSV の表記どおりに指定してください。`);
  const around = Number(options.around ?? 3);
  const from = Math.max(0, at - around);
  const to = Math.min(items.length, at + around + 1);
  shown = [...(from > 0 ? [null] : []), ...items.slice(from, to), ...(to < items.length ? [null] : [])];
  console.log(`${options.focus}: ${items.length} 地域中 ${items[at].rank} 位`);
}
for (const it of shown) console.log(it ? `${it.rank}\t${it.name}\t${it.value.toLocaleString("ja-JP")}` : "…\t(中略)\t");
const first = items[0], last = items[items.length - 1];
if (last.value !== 0) console.log(`\n${first.name} は ${last.name} の ${(first.value / last.value).toFixed(2)} 倍 (${first.value} ÷ ${last.value})`);
console.log(`対象 ${items.length} 地域${skipped ? `、数値でない値で除いた ${skipped} 地域` : ""}`);
if (national && national[valueCol] !== "") console.log(`参考 (順位に含めない): ${national[codeCol + 1]} ${Number(national[valueCol]).toLocaleString("ja-JP")}`);

function parseLine(line) {
  const out = []; let cur = ""; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur); return out;
}
