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
