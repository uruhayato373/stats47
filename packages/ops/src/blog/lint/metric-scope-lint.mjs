/**
 * metric-scope-lint — 図の指標が「誰の値か」を、本文が取り違えていないか見る。
 *
 * なぜ要るか (成長キュー、2026-12-26): 公開中の77本の審査で、同じ型の誤りが何本も見つかった。
 * 家計調査の値は県庁所在市の二人以上の世帯のものなのに、断りなく「兵庫県が1位」と書く。
 * 都道府県財政の指標は県の会計だけなのに、市町村の税や交付税を含むと書く。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../../../config/datasets.mjs";

const METRICS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..", datasetDir("metrics.definitions"));

const CITY_NOTICE = /県庁所在|所在市|区部|所在地の/;
const INCLUDES_MUNICIPAL = /市町村(?:税|分|への交付分?|の(?:税収|歳入|歳出|会計|分))?(?:[をもと]|まで)?(?:含む|含み|含め|合わせ|足し|合計)/;

/** 定義の TS から、県庁所在市の値か・県の会計の値かを読む。定義が無ければ null。 */
export function readMetricScope(rankingKey, dir = METRICS_DIR) {
  if (!/^[a-z0-9-]+$/.test(rankingKey ?? "")) return null;
  const file = path.join(dir, `${rankingKey}.ts`);
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, "utf8");
  return {
    capitalCity: /"kind": "kakei-chousa"/.test(text) || /値は都道府県庁所在市/.test(text) || /県庁所在市[（(]二人以上/.test(text),
    prefectureFinance: /"subtitle": "[^"]*都道府県財政/.test(text),
  };
}

const keysOf = ({ json, source }) =>
  [json?.rankingKey, source?.rankingKey, source?.xKey, source?.yKey, ...(source?.rankingKeys ?? [])].filter((key) => typeof key === "string");

/** @returns {{blockers: string[], warnings: string[]}} */
export function lintMetricScope(markdown, charts, scopeOf = readMetricScope) {
  const scopes = [...new Set(charts.flatMap(keysOf))].map((key) => ({ key, ...scopeOf(key) }));
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, "");
  const blockers = [];
  const warnings = [];

  const city = scopes.filter((s) => s.capitalCity);
  if (city.length > 0 && !CITY_NOTICE.test(body)) {
    blockers.push(`METRIC_SCOPE_CITY: ${city.map((s) => s.key).join("・")} は県庁所在市 (東京は区部) の値 (家計調査は二人以上の世帯) ですが、本文に断りがありません。最初に値を書く所で示してください`);
  }
  const finance = scopes.filter((s) => s.prefectureFinance);
  const sentence = finance.length > 0 && body.split(/[。\n]/).find((s) => INCLUDES_MUNICIPAL.test(s) && !/含みません|含まない|含めない|含まず|合わせると|かどうか|別/.test(s));
  if (sentence) {
    warnings.push(`METRIC_SCOPE_FINANCE: ${finance.map((s) => s.key).join("・")} は県の会計だけの値です。市町村分を含むと読める文を確かめてください: 「${sentence.trim().slice(0, 80)}」`);
  }
  return { blockers, warnings };
}
