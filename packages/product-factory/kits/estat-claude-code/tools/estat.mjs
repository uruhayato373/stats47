// e-Stat API の共通部品。Node 18 以上の標準機能だけで動く (追加のインストール不要)。
// appId は環境変数 ESTAT_APP_ID か、このフォルダ直下の .env から読む。画面やファイルに出さない。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const KIT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_URL = "https://api.e-stat.go.jp/rest/3.0/app/json";

export function getAppId() {
  if (process.env.ESTAT_APP_ID) return process.env.ESTAT_APP_ID.trim();
  const envFile = path.join(KIT_ROOT, ".env");
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*ESTAT_APP_ID\s*=\s*"?([^"\s#]+)"?/);
      if (m) return m[1];
    }
  }
  fail("e-Stat のアプリケーション ID が見つかりません。.env に ESTAT_APP_ID=あなたのID と書いてください (手順書の第 2 章)。");
}

export function fail(message) {
  console.error(`エラー: ${message}`);
  process.exit(1);
}

// e-Stat を呼んで JSON を返す。STATUS 0 = 正常、1 = 該当データなし (空として返す)、それ以外はエラー。
export async function callEstat(apiName, params) {
  const query = new URLSearchParams({ appId: getAppId(), lang: "J", ...params });
  let res;
  try {
    res = await fetch(`${BASE_URL}/${apiName}?${query}`);
  } catch (e) {
    fail(`e-Stat に接続できませんでした (${e.cause?.code ?? e.message})。ネットワークを確認してください。`);
  }
  if (!res.ok) fail(`e-Stat が HTTP ${res.status} を返しました。時間をおいて試してください。`);
  const json = await res.json();
  const root = Object.values(json)[0];
  const status = Number(root?.RESULT?.STATUS);
  if (status === 0) return { root, empty: false };
  if (status === 1) return { root, empty: true };
  fail(`e-Stat のエラー (STATUS ${status}): ${root?.RESULT?.ERROR_MSG ?? "不明"}`);
}

// 出典として残す URL (appId を含めない)
export function sourceUrl(apiName, params) {
  return `${BASE_URL}/${apiName}?${new URLSearchParams({ lang: "J", ...params })}`;
}

// 確定前の数字か (統計の名前に速報・概数などが入る)
export const PRELIMINARY = /速報|概数|暫定|概算|推計値（暫定）/;
export function tableName(t) {
  const spec = t.STATISTICS_NAME ?? "";
  return typeof spec === "object" ? spec.$ : spec;
}

export const asArray = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

// tools/fetch-csv.mjs が書いた CSV を読み、地域 1 つにつき 1 行の表として返す (rank.mjs・calc.mjs が使う)。
// 地域の列は「〜コード」で値が 5 桁の列。名前はその右の列。全国は 00000 だが、表によっては別のコード (00100 など) なので名前でも見る。
export const isNational = (r) => r.code === "00000" || r.name === "全国";
// 表によって「青森県」と「青森」、「東京都」と「東京」のように書き方が違うので、突き合わせには末尾の府・県と東京都の都を除いた名前を使う
// (「京都」の都は除かない)
export const regionKey = (name) => String(name ?? "").trim().replace(/(府|県)$/, "").replace(/^東京都$/, "東京");
export function readRegionCsv(file) {
  if (!file || !fs.existsSync(file)) fail(`CSV が見つかりません: ${file ?? "(未指定)"}`);
  const [header, ...rows] = fs.readFileSync(file, "utf8").replace(/^﻿/, "").trim().split(/\r?\n/).map(parseCsvLine);
  const valueCol = header.indexOf("値");
  const unitCol = header.indexOf("単位");
  // 社会・人口統計体系は「観測値コード」も 5 桁 (全行 00001) なので、見出しが地域を指す列を先に選び、無ければ値の種類が最も多い列にする
  const codeCols = header.map((_, i) => i).filter((i) => header[i].endsWith("コード") && rows.every((r) => /^\d{5}$/.test(r[i])));
  const kinds = (i) => new Set(rows.map((r) => r[i])).size;
  const codeCol = codeCols.find((i) => /地域|都道府県|市区町村/.test(header[i])) ?? codeCols.sort((x, y) => kinds(y) - kinds(x))[0] ?? -1;
  if (valueCol < 0 || codeCol < 0) fail(`「値」列か地域コードの列が見つかりません (${file})。tools/fetch-csv.mjs が書いた CSV を指定してください。`);
  const codes = new Set(rows.map((r) => r[codeCol]));
  if (codes.size !== rows.length) fail(`地域が重複しています (${file}: ${rows.length} 行に ${codes.size} 地域)。年・男女などを 1 つに絞って取り直してください。`);
  return rows.map((r) => ({
    code: r[codeCol],
    name: r[codeCol + 1],
    unit: unitCol >= 0 ? r[unitCol] : "",
    value: r[valueCol] === "" ? null : Number(r[valueCol]),
  }));
}

function parseCsvLine(line) {
  const out = []; let cur = ""; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur); return out;
}

export function csvCell(s) {
  const t = String(s ?? "");
  return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

// 浮動小数の端数 (35.2 - 29.3 = 5.900000000000002) を表示から消す
export const tidy = (x) => Number(x.toPrecision(12));

// 「--key value」形式の引数を読む。値の無いものは true。
export function parseArgs(argv) {
  const positional = [];
  const options = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) { positional.push(a); continue; }
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) options[key] = true;
    else { options[key] = next; i++; }
  }
  return { positional, options };
}
