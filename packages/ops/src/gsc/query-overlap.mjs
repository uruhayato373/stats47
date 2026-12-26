#!/usr/bin/env node
/**
 * 同じ検索語にサイトの複数ページが出ている組を、ページの組ごとに数える (読み取り専用)。
 *
 * 1 つの検索語に 2 ページが出ること自体は不具合ではない。ここでは「問いが重なっている疑いの強い順」を出すだけで、
 * 統合・転送・効果は判定しない。本文を読んで役割の違いを確かめるのは編集の担当。
 *
 *   npm run gsc:query-overlap                 # 最新の週
 *   npm run gsc:query-overlap -- 2026-W51 --json
 *
 * 入力: data/gsc/snapshots/<週>/page-queries.csv (28 日)。隣の週とは 21 日重なるので、件数の前週比は取らない。
 * 見出し付き URL (#...) は同じページにまとめる。GSC は匿名化した検索語と上限を超えた行を返さないので、件数は下限。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../../config/datasets.mjs";
import { parseCsv } from "../metrics/lib/measurement-cycle.mjs";

const ROOT = resolve(fileURLToPath(new URL("../../../../", import.meta.url)));
const SITE = "https://stats47.jp";

/** 1 ページがその検索語で持つ最低の表示回数。1〜数回の表示は順位の揺れで出るため、重なりに数えない。 */
export const MIN_IMPRESSIONS = 10;
/** 重なる検索語がこれ未満の組は、たまたま 1 語が当たっただけなので候補にしない。 */
export const MIN_SHARED_QUERIES = 2;

const sectionOf = (path) => path.split("/").slice(1, path.startsWith("/municipalities/ranking/") ? 3 : 2).join("/") || "home";

/** ページの組の種類。同じ種類どうしは問いの重なり、違う種類は役割の書き分けと相互リンクを見る。 */
export function kindOf(a, b) {
  const [x, y] = [sectionOf(a), sectionOf(b)].sort();
  return x === y ? `${x} どうし` : `${x} と ${y}`;
}

export function findOverlaps(rows, { minImpressions = MIN_IMPRESSIONS, minShared = MIN_SHARED_QUERIES } = {}) {
  const byQuery = new Map();
  for (const row of rows) {
    if (!row.page?.startsWith(SITE)) continue;
    const page = row.page.slice(SITE.length).split(/[?#]/)[0] || "/";
    const pages = byQuery.get(row.query) ?? byQuery.set(row.query, new Map()).get(row.query);
    const cell = pages.get(page) ?? { impressions: 0, clicks: 0 };
    cell.impressions += Number(row.impressions);
    cell.clicks += Number(row.clicks);
    if (!Number.isFinite(cell.impressions) || !Number.isFinite(cell.clicks)) throw new Error(`数値でない行: ${row.page} ${row.query}`);
    pages.set(page, cell);
  }
  const pairs = new Map();
  for (const [query, pages] of byQuery) {
    const seen = [...pages].filter(([, c]) => c.impressions >= minImpressions).sort(([a], [b]) => (a < b ? -1 : 1));
    for (let i = 0; i < seen.length; i++) {
      for (let j = i + 1; j < seen.length; j++) {
        const [[a, x], [b, y]] = [seen[i], seen[j]];
        const key = `${a} ${b}`;
        const pair = pairs.get(key) ?? { a, b, kind: kindOf(a, b), queries: [], shared: 0, clicksA: 0, clicksB: 0 };
        // 少ない側の表示を重なりの大きさとする。多い側で測ると、片方が 1 回出ただけの大きな検索語が上に来る。
        const shared = Math.min(x.impressions, y.impressions);
        pair.queries.push({ query, shared });
        pair.shared += shared;
        pair.clicksA += x.clicks;
        pair.clicksB += y.clicks;
        pairs.set(key, pair);
      }
    }
  }
  const list = [...pairs.values()].filter((p) => p.queries.length >= minShared);
  for (const p of list) p.queries.sort((a, b) => b.shared - a.shared);
  list.sort((a, b) => b.shared - a.shared || (a.a + a.b < b.a + b.b ? -1 : 1));
  return { queries: byQuery.size, pairs: list };
}

/** 分冊 (page-queries.part2.csv …) があれば続けて読む。 */
export function readPageQueries(week, dir = join(ROOT, datasetDir("gsc.snapshots"))) {
  const first = join(dir, week, "page-queries.csv");
  const rows = parseCsv(readFileSync(first, "utf8"));
  for (let n = 2; existsSync(first.replace(/\.csv$/, `.part${n}.csv`)); n++) {
    rows.push(...parseCsv(readFileSync(first.replace(/\.csv$/, `.part${n}.csv`), "utf8")));
  }
  if (!rows.length || !("query" in rows[0]) || !("page" in rows[0])) throw new Error(`検索語とページの行が無い: ${first}`);
  return rows;
}

export function latestWeek(dir = join(ROOT, datasetDir("gsc.snapshots"))) {
  const week = readdirSync(dir).filter((w) => /^\d{4}-W\d{2}$/.test(w) && existsSync(join(dir, w, "page-queries.csv"))).sort().at(-1);
  if (!week) throw new Error("page-queries.csv のある週が無い");
  return week;
}

export function main(argv = process.argv.slice(2)) {
  const week = argv.find((a) => /^\d{4}-W\d{2}$/.test(a)) ?? latestWeek();
  const { queries, pairs } = findOverlaps(readPageQueries(week));
  if (argv.includes("--json")) return void console.log(JSON.stringify({ week, queries, pairs }, null, 2));
  const kinds = {};
  for (const p of pairs) kinds[p.kind] = (kinds[p.kind] ?? 0) + 1;
  console.log(`${week} 検索語 ${queries} 件のうち、${MIN_SHARED_QUERIES} 語以上で重なるページの組 ${pairs.length} 件 (28 日・各 ${MIN_IMPRESSIONS} 表示以上)`);
  console.log(Object.entries(kinds).sort(([, a], [, b]) => b - a).map(([k, n]) => `${k} ${n}`).join(" / "));
  console.log("\n| 重なる表示 | 語数 | クリック | ページの組 | 主な検索語 |\n|---:|---:|---|---|---|");
  for (const p of pairs.slice(0, 20)) {
    console.log(`| ${p.shared} | ${p.queries.length} | ${p.clicksA} / ${p.clicksB} | ${p.a} ・ ${p.b} | ${p.queries.slice(0, 2).map((q) => q.query).join("、").replaceAll("|", "\\|")} |`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
