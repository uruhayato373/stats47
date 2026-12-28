#!/usr/bin/env node
/**
 * 県名×市区町村ランキングを作らない県 (値のある自治体が下限未満) を配信値から求め、台帳の missingPrefectures と照合する。
 * 判定は packages/ops/src/ranking/municipality-prefecture-waves.mjs の groupMissingPrefectures。
 *
 * 読むもの: 台帳 municipalities.prefecture-ranking・公開 R2 の app/municipalities/ranking/<key>/values.json。
 * 配信がまだ無い指標 (404) は --local <dir>/<key>.json (同じ形) から読む。どちらにも無ければ台帳の記載を残して名前を出す。
 *
 * Usage: node .claude/scripts/municipalities/prefecture-ranking-pairs.mjs [--write] [--local <dir>]
 *   --write なし: 台帳と違えば exit 1 / --write: 台帳を書き直す
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { datasetPath } from "../../../config/datasets.mjs";
import { PREFECTURE_COUNT, PREF_AREA_CODES } from "../../../packages/area/mirror/prefectures.cjs";
import { R2_PUBLIC_ORIGIN } from "../../../packages/r2-storage/mirror/r2-keys.mjs";
import { groupMissingPrefectures } from "../../../packages/ops/src/ranking/municipality-prefecture-waves.mjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const BASE_URL = `${R2_PUBLIC_ORIGIN}/app/municipalities/ranking`;
const CONCURRENCY = 24;

const args = process.argv.slice(2);
const localDir = args.includes("--local") ? args[args.indexOf("--local") + 1] : null;
const ledgerPath = path.join(PROJECT_ROOT, datasetPath("municipalities.prefecture-ranking"));
const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
const keys = ledger.waves.flatMap((wave) => wave.keys);
const prefCodes = PREF_AREA_CODES;

async function readRows(key) {
  const local = localDir && path.join(localDir, `${key}.json`);
  if (local && fs.existsSync(local)) return JSON.parse(fs.readFileSync(local, "utf8")).values;
  const response = await fetch(`${BASE_URL}/${key}/values.json`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${key}: HTTP ${response.status}`);
  return (await response.json()).values;
}

const valuesByKey = new Map();
const absent = [];
const pending = [...keys];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let key = pending.shift(); key; key = pending.shift()) {
      const rows = await readRows(key);
      if (rows) valuesByKey.set(key, rows);
      else absent.push(key);
    }
  })
);

const computed = groupMissingPrefectures(valuesByKey, { prefCodes, min: ledger.minMunicipalities });
// 配信の無い指標は判定できないので、台帳の記載をそのまま残す
for (const group of ledger.missingPrefectures) {
  const kept = group.keys.filter((key) => absent.includes(key));
  if (kept.length) computed.push({ prefectures: group.prefectures, keys: kept });
}
const flat = (groups) => new Map(groups.flatMap((group) => group.keys.map((key) => [key, group.prefectures.join(",")])));
const [before, after] = [flat(ledger.missingPrefectures), flat(computed)];
const changed = keys.filter((key) => before.get(key) !== after.get(key));
const pairs = keys.length * PREFECTURE_COUNT - computed.reduce((sum, group) => sum + group.keys.length * group.prefectures.length, 0);
console.log(`指標 ${keys.length} / 県別ページ ${pairs} / 台帳との差 ${changed.length}${changed.length ? `: ${changed.slice(0, 10).join(", ")}` : ""}`);
if (absent.length) console.log(`配信が無く判定していない指標 ${absent.length}: ${absent.join(", ")}`);
if (args.includes("--write")) {
  fs.writeFileSync(ledgerPath, `${JSON.stringify({ ...ledger, missingPrefectures: computed }, null, 2)}\n`);
} else if (changed.length) {
  process.exitCode = 1;
}
