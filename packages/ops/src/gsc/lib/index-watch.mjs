import { fixedRankingPaths } from "./url-inspection-core.cjs";
import { parse } from "csv-parse/sync";
import { SITE_ORIGIN } from "../../../../types/mirror/site-config.cjs";
import { isIntentionallyNonIndexableResource } from "../coverage-policy.mjs";
import { sitemapKey } from "./coverage-queue-state.mjs";

// URL検査は標本。行がない、または検査エラーのURLを未登録として数えない。
export function inspectionRows(text) {
  const rows = new Map();
  for (const r of parse(text, { bom: true, columns: true, skip_empty_lines: true })) {
    if (!r.url || r.verdict === undefined || rows.has(r.url)) throw new Error("URL検査CSVの欠損または重複");
    rows.set(r.url, r);
  }
  return rows;
}

export function observed(row) {
  return ["PASS", "NEUTRAL", "FAIL"].includes(row?.verdict);
}

export function pairedChange(before, after) {
  let matched = 0, gained = 0, lost = 0;
  for (const [url, prev] of before) {
    const next = after.get(url);
    if (!observed(prev) || !observed(next)) continue;
    matched++;
    if (prev.verdict !== "PASS" && next.verdict === "PASS") gained++;
    if (prev.verdict === "PASS" && next.verdict !== "PASS") lost++;
  }
  return { matched, gained, lost };
}

export function startWatch(day, rows) {
  const targets = [];
  for (const [url, row] of rows) {
    if (!observed(row) || row.verdict === "PASS" || !url.startsWith(SITE_ORIGIN + "/")) continue;
    const path = url.slice(SITE_ORIGIN.length);
    if (/^\/ranking\/[a-z0-9-]+$/.test(path)) targets.push({ path, initial: row.coverageState });
  }
  if (!targets.length) throw new Error("追跡開始日に未登録ランキングがない");
  return { baseline: day, targets, history: [] };
}

export function recordInspection(watch, day, rows, previous) {
  if (day < watch.baseline || day < watch.history.at(-1)?.day) return;
  for (const repair of watch.repairs ?? []) {
    const current = rows.get(SITE_ORIGIN + repair.path);
    if (!observed(current)) continue;
    repair.day = day;
    repair.crawl = current.lastCrawlTime || "";
    repair.state = current.coverageState || current.verdict;
    repair.confirmed = current.verdict === "PASS" && Date.parse(repair.crawl) > Date.parse(repair.deployed);
  }
  const results = watch.targets.map(t => rows.get(SITE_ORIGIN + t.path)).filter(observed);
  const entry = { day, checked: results.length, indexed: results.filter(r => r.verdict === "PASS").length };
  const fixed = fixedRankingPaths(watch.targets).map(path => rows.get(SITE_ORIGIN + path)).filter(observed);
  entry.fixedChecked = fixed.length;
  entry.fixedIndexed = fixed.filter(r => r.verdict === "PASS").length;
  // 生CSVの保存期間を過ぎても比較値は保持する。同日再実行では二重計上しない。
  if (previous) entry.pair = { from: previous.day, ...pairedChange(previous.rows, rows) };
  else if (watch.history.at(-1)?.day === day) entry.pair = watch.history.at(-1).pair;
  watch.history = [...watch.history.filter(r => r.day !== day), entry];
}

export function publicTargets(watch, queue, sitemap) {
  const urls = new Map(watch.targets.map(t => [SITE_ORIGIN + t.path, "ranking"]));
  for (const repair of watch.repairs ?? []) urls.set(SITE_ORIGIN + repair.path, "repaired");
  // 過去の404等で現行サイトマップに載っているものは、放置せず再検査する。
  for (const { url, gsc_category: category } of queue) {
    if (!["not-found-404", "soft-404", "server-error-5xx"].includes(category)) continue;
    if (url.startsWith(SITE_ORIGIN + "/") && !isIntentionallyNonIndexableResource(url) &&
        sitemap.has(sitemapKey(url)) && !urls.has(url)) urls.set(url, category);
  }
  return urls;
}

export function publicCheck(result, url, sitemap) {
  const { status, signals } = result;
  const issues = [];
  if (!sitemap.has(sitemapKey(url))) issues.push("サイトマップ外");
  if (!status) issues.push("取得不能");
  else if (status !== 200) issues.push("HTTP " + status);
  else if (!signals) issues.push("HTMLなし");
  else {
    if (signals.robotsNoindex) issues.push("noindex");
    if (signals.softNotFound) issues.push("見つからない旨の題名");
    if (!signals.canonical) issues.push("canonicalなし");
    else if (signals.canonical !== url) issues.push("canonical相違");
  }
  return { status, issues };
}
