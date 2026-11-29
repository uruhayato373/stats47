#!/usr/bin/env node
/**
 * seo-proposals.mjs — Claude を使わない SEO 文案レーン (NotebookLM が文案、決定的コードが選定と検査)。
 *
 * 選定・質問・検査・置換の本体は packages/ops/src/search-growth/notebooklm-seo.mjs (テストもそこ)。
 * この入口は I/O だけを持つ: 候補の読み込み、Claude レーンの open PR の除外、NotebookLM の呼び出し、結果の保存。
 *
 * 2 段に分ける (土曜の作業フォルダで追跡ファイルを書き換えて並行作業とぶつからないように):
 *   1. 案を作る (土曜バッチ scripts/scheduled/weekly-saturday.sh が呼ぶ。追跡ファイルは変えない)
 *        node .claude/scripts/notebooklm/seo-proposals.mjs [--limit 10] [--notebook "stats47 SEO"] [--dry-run]
 *      → .local/notebooklm-seo/<日付>/proposals.json
 *   2. 通った案を台帳へ当てる (作業ブランチで人かエージェントが実行し、差分を PR にする)
 *        node .claude/scripts/notebooklm/seo-proposals.mjs --apply .local/notebooklm-seo/<日付>/proposals.json
 *
 * --mismatch は NotebookLM を呼ばず、検索語とページのずれ (都道府県 ↔ 県庁所在市、支出額 ↔ 消費量) を一覧にする。
 * --dry-run は NotebookLM を呼ばず、選定と質問文の組み立てまでを確かめる。
 * NotebookLM の認証切れ (wrapper の exit 2) は記録して止め、exit 0 で返す (土曜バッチ全体を止めない)。
 * 再ログインはオーナーが `~/bin/notebooklm login` を実行する。
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PATHS, readJson } from "../../../packages/ops/src/search-growth/lib/state.mjs";
import { editableFile } from "../../../packages/ops/src/search-growth/keyword-cycle.mjs";
import { selectTargets, readCurrentCopy, buildQuestion, parseAnswer, validateProposal, applyProposal, pickQueries, buildFacts, rejectTemplateDuplicates, findQueryMismatches } from "../../../packages/ops/src/search-growth/notebooklm-seo.mjs";
import { readCsv } from "../../../packages/ops/src/metrics/update-history-csv.mjs";
import { datasetDir } from "../../../config/datasets.mjs";
import { SITE_ORIGIN } from "../../../packages/types/mirror/site-config.cjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const CROSS_QUERY = path.join(ROOT, ".claude/scripts/notebooklm/notebooklm-cross-query.mjs");

function parseArgs(argv) {
  const a = { limit: 10, notebook: "stats47 SEO", dryRun: false, apply: null, mismatch: false };
  for (let i = 2; i < argv.length; i++) {
    const v = argv[i];
    if (v === "--limit") a.limit = Number(argv[++i]);
    else if (v === "--notebook") a.notebook = argv[++i];
    else if (v === "--dry-run") a.dryRun = true;
    else if (v === "--mismatch") a.mismatch = true;
    else if (v === "--apply") a.apply = argv[++i];
    else if (v === "--help" || v === "-h") { console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0]); process.exit(0); }
    else { console.error(`unknown arg: ${v}`); process.exit(1); }
  }
  if (!Number.isInteger(a.limit) || a.limit < 1 || a.limit > 20) { console.error("--limit は 1〜20"); process.exit(1); }
  return a;
}

/** Claude のキーワード改善レーンが open PR で扱っている URL (同じページを二重に書き換えない) */
function claudeLaneUrls() {
  const r = spawnSync("gh", ["pr", "list", "--label", "seo-keyword-cycle", "--state", "open", "--json", "body"], { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) return { urls: new Set(), note: "gh で open PR を読めない (除外なしで続行)" };
  const urls = new Set();
  for (const pr of JSON.parse(r.stdout || "[]")) for (const m of String(pr.body).matchAll(/対象: (\/\S+)/g)) urls.add(m[1]);
  return { urls, note: null };
}

function ask(notebook, question) {
  const r = spawnSync(process.execPath, [CROSS_QUERY, "--notebooks", notebook, "--json", question], { cwd: ROOT, encoding: "utf8", timeout: 180_000 });
  if (r.status === 2) return { status: "auth-required" };
  if (r.status !== 0) return { status: "error", error: (r.stderr || `exit ${r.status}`).trim().slice(0, 300) };
  try {
    const res = JSON.parse(r.stdout).results?.[0];
    if (!res || res.error) return { status: "error", error: res?.error ?? "結果なし" };
    return { status: "answered", answer: res.response?.answer ?? "" };
  } catch {
    return { status: "error", error: "wrapper の出力を JSON として読めない" };
  }
}

/** 最新週の GSC 検索語 (サイト全体)。週の CSV が無ければ空 (質問に検索語を載せないだけ) */
function latestQueryRows() {
  const dir = path.join(ROOT, datasetDir("gsc.snapshots").replace(/\/\{week\}.*$/, ""));
  const weeks = fs.existsSync(dir) ? fs.readdirSync(dir).filter((w) => /^\d{4}-W\d{2}$/.test(w)).sort() : [];
  const week = weeks.at(-1);
  const csv = week ? readCsv(path.join(dir, week, "queries.csv")) : null;
  return { week: week ?? null, rows: csv?.rows ?? [] };
}

/** 本番のランキング JSON から確認済みの事実を作る (公開の配布 route を読むだけ)。取れなければ null */
async function fetchFacts(url) {
  const key = /^\/ranking\/([a-z0-9-]+)$/.exec(url)?.[1];
  if (!key) return null;
  try {
    const res = await fetch(`${SITE_ORIGIN}/api/ranking/${key}/download?format=json`, { headers: { "user-agent": "Mozilla/5.0 (stats47 notebooklm-seo read-only)" }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return null;
    return buildFacts(await res.json());
  } catch {
    return null;
  }
}

async function generate(args) {
  const candidates = readJson(PATHS.candidates, {})?.candidates ?? [];
  const lane = claudeLaneUrls();
  const queryData = latestQueryRows();
  // seoTitle / seoDescription を持たない台帳 (調査ハブの JSON など) は当てられないので、読めたページだけで limit 件を満たす
  const targets = selectTargets(candidates, { limit: Number.MAX_SAFE_INTEGER, excludeUrls: lane.urls, editableFileOf: (u) => editableFile(ROOT, u) })
    .map((t) => ({ t, copy: readCurrentCopy(fs.readFileSync(path.join(ROOT, t.file), "utf8")) }))
    .filter((x) => x.copy)
    .map((x) => ({ ...x, queries: pickQueries(queryData.rows, x.copy) }))
    // 検索語の手がかりがあるページを先に (無いページは型どおりの言い換えしか出ない。2026-11-29 の試行)。同順位は元の score 順
    .sort((a, b) => (b.queries.length > 0) - (a.queries.length > 0))
    .slice(0, args.limit);
  let results = [];
  let stopped = null;
  for (const { t, copy, queries } of targets) {
    const facts = await fetchFacts(t.url);
    const question = buildQuestion(t, copy, { queries, facts });
    if (args.dryRun) { results.push({ ...t, status: "dry-run", current: copy, queries, facts, question }); continue; }
    if (stopped) { results.push({ ...t, status: "not-asked" }); continue; }
    const res = ask(args.notebook, question);
    if (res.status === "auth-required") { stopped = "NotebookLM の認証切れ。`~/bin/notebooklm login` を実行して再度回す"; results.push({ ...t, status: "not-asked" }); continue; }
    if (res.status === "error") { results.push({ ...t, status: "error", error: res.error }); continue; }
    const proposal = parseAnswer(res.answer);
    const v = validateProposal(proposal, copy, facts);
    results.push({ ...t, status: v.ok ? "passed" : "rejected", current: copy, queries, facts, proposal, reason: proposal?.reason ?? null, reasons: v.reasons, patches: v.patches });
  }
  results = rejectTemplateDuplicates(results);
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
  const outDir = path.join(ROOT, ".local/notebooklm-seo", day);
  fs.mkdirSync(outDir, { recursive: true });
  const out = { schemaVersion: 1, generatedAt: new Date().toISOString(), notebook: args.notebook, queriesWeek: queryData.week, dryRun: args.dryRun, stopped, laneNote: lane.note, results };
  const file = path.join(outDir, "proposals.json");
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
  const count = (s) => results.filter((r) => r.status === s).length;
  console.log(`[notebooklm-seo] 対象 ${targets.length} / 合格 ${count("passed")} / 不合格 ${count("rejected")} / エラー ${count("error")}${stopped ? ` / 停止: ${stopped}` : ""}`);
  console.log(`[notebooklm-seo] wrote ${path.relative(ROOT, file)}`);
}

/** 検索語とページのずれの一覧 (NotebookLM を呼ばない)。リンクやページの追加でしか埋まらないずれを数える */
function mismatch() {
  const candidates = readJson(PATHS.candidates, {})?.candidates ?? [];
  const queryData = latestQueryRows();
  const pages = selectTargets(candidates, { limit: Number.MAX_SAFE_INTEGER, editableFileOf: (u) => (u.startsWith("/ranking/") ? editableFile(ROOT, u) : null) })
    .map((t) => ({ url: t.url, copy: readCurrentCopy(fs.readFileSync(path.join(ROOT, t.file), "utf8")) }))
    .filter((p) => p.copy)
    .map((p) => ({ ...p, queries: pickQueries(queryData.rows, p.copy, Number.MAX_SAFE_INTEGER) }));
  const rows = findQueryMismatches(pages, (key) => editableFile(ROOT, `/ranking/${key}`) !== null);
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
  const outDir = path.join(ROOT, ".local/notebooklm-seo", day);
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, "query-mismatch.md");
  fs.writeFileSync(file, [`# 検索語とページのずれ (GSC ${queryData.week}・サイト全体の検索語を語の一致で近似)`, "", "| ページ | ずれ | 表示回数 | もう一方の測り方のページ |", "|---|---|---|---|", ...rows.map((r) => `| ${r.url} | ${r.kind === "scope" ? "都道府県で検索・ページは県庁所在市" : "測り方が違う"} | ${r.impressions} | ${r.sibling ?? "-"} |`), ""].join("\n"));
  console.log(`[notebooklm-seo] ずれ ${rows.length} 件 → ${path.relative(ROOT, file)}`);
}

function apply(file) {
  const data = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
  let applied = 0;
  for (const r of data.results.filter((x) => x.status === "passed")) {
    const abs = path.join(ROOT, r.file);
    const before = fs.readFileSync(abs, "utf8");
    // 案を作った後に台帳が変わっていたら当てない (古い文面を前提にした案を上書きしない)
    const now = readCurrentCopy(before);
    if (!now || now.seoTitle !== r.current.seoTitle || now.seoDescription !== r.current.seoDescription) { console.warn(`[skip] ${r.url}: 案を作った後に台帳が変わった`); continue; }
    fs.writeFileSync(abs, applyProposal(before, r.patches, r.url));
    applied++;
    console.log(`[apply] ${r.url} (${r.file})`);
  }
  console.log(`[notebooklm-seo] ${applied} 件を当てた。差分を確認して PR にする`);
}

const args = parseArgs(process.argv);
if (args.apply) apply(args.apply);
else if (args.mismatch) mismatch();
else await generate(args);
