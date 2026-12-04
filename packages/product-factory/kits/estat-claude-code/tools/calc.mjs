// 計算の道具 (暗算させないため)。使い方は 2 つ。
//   式を計算する:        node tools/calc.mjs "35.2 - 29.3"
//                         使える記号は 数字・+ - * / ( ) だけ。結果は式と一緒に出す。
//   地域ごとに割り算する: node tools/calc.mjs --divide <分子のCSV> <分母のCSV> [--scale 100000] [--unit 単位] --out output/名前.csv
//                         2 つの CSV を地域で突き合わせ、値 = 分子 ÷ 分母 × scale を地域ごとに計算して CSV に書く。
//                         突き合わせは地域コードが同じで名前も合う行、無ければ名前 (末尾の都・府・県を除く) で行う。表によってコードの付け方が違うため。
//                         書いた CSV は tools/rank.mjs で並べ替えられる。出典は 2 つの表の両方を <名前>.source.json に書く。
import fs from "node:fs";
import path from "node:path";
import { KIT_ROOT, csvCell, fail, parseArgs, readRegionCsv, regionKey, tidy } from "./estat.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));

if (options.divide) {
  divide(String(options.divide), positional[0]);
} else {
  const expr = positional.join(" ");
  if (!expr) fail('式を指定してください。例: node tools/calc.mjs "35.2 - 29.3"');
  console.log(`${expr} = ${tidy(evaluate(expr))}`);
}

function divide(numFile, denFile) {
  if (!denFile) fail("分母の CSV を指定してください。例: node tools/calc.mjs --divide output/hospitals.csv output/population.csv --scale 100000 --out output/hospitals-per-100k.csv");
  if (!options.out || options.out === true) fail("--out で書き出す CSV の名前を指定してください (例: --out output/hospitals-per-100k.csv)。");
  const scale = Number(options.scale ?? 1);
  if (!Number.isFinite(scale) || scale <= 0) fail("--scale には正の数を指定してください (例: 100000)。");
  const num = readRegionCsv(numFile);
  const denRows = readRegionCsv(denFile);
  const byCode = new Map(denRows.map((r) => [r.code, r]));
  const byName = new Map(denRows.map((r) => [regionKey(r.name), r]));
  const match = (n) => {
    const c = byCode.get(n.code);
    return c && regionKey(c.name) === regionKey(n.name) ? c : byName.get(regionKey(n.name));
  };
  const unit = options.unit && options.unit !== true ? String(options.unit) : `${num[0]?.unit ?? ""}/${denRows[0]?.unit ?? ""}${scale === 1 ? "" : ` (×${scale})`}`;

  // 分母の表に無い地域 (指定都市の再掲など) は CSV に入れず、名前だけを報告する。分母があって数値でないものは空欄で残す。
  const missing = [];
  const unmatched = [];
  const rows = [];
  const pairs = new Map();
  for (const n of num) {
    const d = match(n);
    if (!d) { unmatched.push(n.name); continue; }
    pairs.set(d.code, { n, d });
    if (n.value === null || d.value === null || d.value === 0) {
      missing.push(n.name);
      rows.push([d.code, d.name, unit, "", "分子か分母が数値でない"]);
    } else rows.push([d.code, d.name, unit, String(tidy((n.value / d.value) * scale)), ""]);
  }

  const out = path.resolve(options.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const csv = "﻿" + [["地域コード", "地域", "単位", "値", "注記"], ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
  fs.writeFileSync(out, csv);

  const formula = `${path.basename(numFile)} の値 ÷ ${path.basename(denFile)} の値${scale === 1 ? "" : ` × ${scale}`}`;
  const source = {
    計算: formula,
    分子: readSource(numFile),
    分母: readSource(denFile),
    加工の表示: "分子と分母の両方の出典を書き、「〜を加工して作成」と添える (CLAUDE.md の決まり)",
    計算日時: new Date().toISOString(),
    計算できなかった地域: missing,
    分母の表に無いので除いた地域: unmatched,
  };
  fs.writeFileSync(out.replace(/\.csv$/i, "") + ".source.json", JSON.stringify(source, null, 2));

  console.log(`${rows.filter((r) => r[3] !== "").length} 地域を計算して書き出しました: ${path.relative(process.cwd(), out)}`);
  console.log(`計算: ${formula} (単位: ${unit})`);
  const sample = rows.find((r) => r[3] !== "");
  if (sample) {
    const { n, d } = pairs.get(sample[0]);
    console.log(`例: ${sample[1]} ${n.value} ÷ ${d.value}${scale === 1 ? "" : ` × ${scale}`} = ${sample[3]}`);
  }
  if (unmatched.length) console.log(`注意: 分母の表に無いので除いた地域が ${unmatched.length} 件あります (${unmatched.slice(0, 5).join("、")}${unmatched.length > 5 ? " ほか" : ""})。指定都市の再掲などなら問題ない。都道府県が入っていたら表の地域の書き方を確かめる。`);
  if (missing.length) console.log(`注意: 計算できなかった地域が ${missing.length} 件あります (${missing.slice(0, 5).join("、")}${missing.length > 5 ? " ほか" : ""})。`);
  const years = [source.分子?.調査年月, source.分母?.調査年月];
  if (years.every(Boolean) && years[0] !== years[1]) console.log(`注意: 分子と分母の調査年月が違います (${years[0]} と ${years[1]})。年をそろえるか、違うことを答えに書く。`);
}

function readSource(csvFile) {
  const file = csvFile.replace(/\.csv$/i, "") + ".source.json";
  if (!fs.existsSync(file)) return { 注意: `出典ファイルがありません (${path.relative(KIT_ROOT, file)})。出典を自分で書き足す` };
  const s = JSON.parse(fs.readFileSync(file, "utf8"));
  return { 出典: s.出典, 統計表ID: s.統計表ID, 作成機関: s.作成機関, 調査年月: s.調査年月, 取得日: s.取得日, 取得条件: s.取得条件 };
}

// 数字・+ - * / ( ) だけの式を計算する (eval は使わない)
function evaluate(text) {
  const tokens = text.replace(/,/g, "").match(/\d+(?:\.\d+)?|[-+*/()]|\S/g) ?? [];
  let i = 0;
  const peek = () => tokens[i];
  const take = () => tokens[i++];
  const expr = () => { let v = term(); while (peek() === "+" || peek() === "-") v = take() === "+" ? v + term() : v - term(); return v; };
  const term = () => { let v = factor(); while (peek() === "*" || peek() === "/") { const op = take(); const r = factor(); if (op === "/" && r === 0) fail("0 で割る式です。"); v = op === "*" ? v * r : v / r; } return v; };
  const factor = () => {
    const t = take();
    if (t === "-") return -factor();
    if (t === "(") { const v = expr(); if (take() !== ")") fail("かっこが閉じていません。"); return v; }
    if (t !== undefined && /^\d/.test(t)) return Number(t);
    fail(`式に使えない文字があります: ${t ?? "(式の終わり)"}。使えるのは数字と + - * / ( ) だけです。`);
  };
  const v = expr();
  if (i < tokens.length) fail(`式の読めない部分があります: ${tokens.slice(i).join(" ")}`);
  return v;
}
