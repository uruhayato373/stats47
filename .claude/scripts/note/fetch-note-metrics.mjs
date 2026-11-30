#!/usr/bin/env node
/** Read-only dashboard collector. Shell entry delegates here; remove the wrapper when scheduled callers use this CLI directly. */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extractDashboardDom, collectDashboardPages } from "../../../packages/ops/src/note/lib/dashboard-dom.mjs";
import { buildDashboardSnapshot, buildCoverMetricsReport, coverMetricsCsv, defaultPeriod, validatePeriod } from "../../../packages/ops/src/note/lib/dashboard-metrics.mjs";
import { measurementContext, unattended } from '../../../packages/ops/src/measurement/browser-session.mjs';
import { assertAccount, launchContext, pruneProfileCaches } from '../../../packages/ops/src/note/lib/note-session.mjs';
import { acceptedNoteGap, noteMetricsExitCode } from '../../../packages/ops/src/measurement/note-inventory.mjs';
import { datasetDir } from "../../../config/datasets.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const pause = ms => new Promise(r => setTimeout(r, ms));
const options = { ...defaultPeriod(), outputDir: join(ROOT, datasetDir("note.dashboard")),
  coverAudit: join(ROOT, `${datasetDir("note.operation-evidence")}/note-cover-audit-latest.json`) };
const flags = { "--start": "start", "--end": "end", "--output-dir": "outputDir", "--cover-audit": "coverAudit" };
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--help") {
    console.log("Usage: npm run note:metrics:fetch -- [--start YYYY-MM-DD --end YYYY-MM-DD] [--output-dir PATH] [--cover-audit PATH]\nDefault: yesterday-ending 28 days (JST). Read-only. Exit 0=complete, 2=incomplete/error. New PV never overwrites legacy views.");
    process.exit(0);
  }
  const key = flags[process.argv[i]];
  if (!key || !process.argv[i + 1] || process.argv[i + 1].startsWith("--")) {
    console.error(`Invalid argument: ${process.argv[i]}`); process.exit(2);
  }
  options[key] = process.argv[++i];
}
const period = { start: options.start, end: options.end };
try { validatePeriod(period); } catch (error) { console.error(error.message); process.exit(2); }
const outputDir = resolve(options.outputDir);
let closed = false;
let playwrightContext;
let playwrightPage;

// ブラウザは note の専用プロファイル (note-session.mjs の launchContext) だけ。計測基盤から呼ばれたときは一時セッションを使う。
// browser-use とオーナーの Chrome は使わない。専用プロファイルは開いた直後に stats47 を照合し、切れていれば入り直しのコマンドを出して止まる。
async function browser(command, ...args) {
  if (!playwrightContext) {
    playwrightContext = unattended() ? await measurementContext('note') : await launchContext();
    if (!unattended()) await assertAccount(playwrightContext);
  }
  playwrightPage ??= await playwrightContext.newPage();
  if (command === 'open') { await playwrightPage.goto(args[0], { waitUntil: 'domcontentloaded', timeout: 45000 }); return {}; }
  if (command === 'eval') return { result: await playwrightPage.evaluate(args[0]) };
  throw new Error('unsupported_browser_command');
}
async function evaluate(code) {
  const data = await browser("eval", code);
  return typeof data.result === "string" ? JSON.parse(data.result) : data.result;
}
async function until(read, accept, label) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    const value = await read();
    if (accept(value)) return value;
    await pause(400);
  }
  throw new Error(`timeout: ${label}`);
}
async function cleanup() {
  if (closed) return;
  closed = true;
  await playwrightContext?.close();
  if (playwrightContext && !unattended()) pruneProfileCaches();
}
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => { cleanup().finally(() => process.exit(2)); });
function writeJson(name, data) {
  writeAtomic(name, `${JSON.stringify(data, null, 2)}\n`);
}
function writeAtomic(name, data) {
  mkdirSync(outputDir, { recursive: true });
  const destination = join(outputDir, name);
  const temp = `${destination}.${process.pid}.tmp`;
  writeFileSync(temp, data);
  renameSync(temp, destination);
}

let snapshot;
let joined;
try {
  const catalog = JSON.parse(execFileSync(process.execPath, ["--import", "tsx", join(ROOT, ".claude/scripts/note/catalog/dump-circulation-json.ts")],
    { cwd: ROOT, encoding: "utf8", maxBuffer: 8_000_000 }));
  console.log("[note-metrics] checking stats47 account");
  await browser("open", "https://note.com/settings/account");
  await until(() => evaluate('JSON.stringify({account:/note ID\\s*stats47\\b/.test(document.body.innerText),login:location.pathname.includes("login")})'),
    state => { if (state.login) throw new Error("login_required"); return state.account; }, "stats47 account");
  // URL parameters were observed after selecting this custom period in the live UI.
  const url = new URL("https://note.com/dashboard");
  url.search = new URLSearchParams({ period: "CUSTOM", date: period.start, to: period.end }).toString();
  await browser("open", url.href);
  const extract = () => evaluate(`JSON.stringify((${extractDashboardDom.toString()})())`);
  const initial = await until(extract, state => state.tableCount === 1 && state.rows.length > 0 && state.articleAggregatedAt, "dashboard ready");
  const paginated = await collectDashboardPages({ initial, read: extract, settle: () => pause(1000),
    loadMore: async previousCount => {
      await until(() => evaluate(`(()=>{const buttons=[...document.querySelectorAll('table[aria-label="記事一覧"]')][0].closest('section').querySelectorAll('button');const b=[...buttons].find(e=>e.textContent.trim()==='もっとみる');if(!b||b.disabled)return false;b.click();return true})()`), Boolean, "more ready");
      return until(extract, next => next.rows.length > previousCount, "pagination progress");
    }, onProgress: (pages, count) => console.log(`[note-metrics] page ${pages}: ${count} articles`) });
  const raw = { ...paginated, account: "stats47" };
  snapshot = buildDashboardSnapshot({ raw, catalog, period });
  snapshot.raw = raw;
  try {
    const cover = JSON.parse(readFileSync(resolve(options.coverAudit), "utf8"));
    joined = buildCoverMetricsReport(snapshot, cover);
  } catch (error) {
    joined = { schemaVersion: 1, generatedAt: new Date().toISOString(), period: snapshot.period,
      status: "incomplete", issues: [`cover_audit_unavailable:${error.message}`], articles: [] };
  }
} catch (error) {
  snapshot ??= { schemaVersion: 2, metricDefinition: "note-dashboard-2026-09-08", account: "stats47",
    fetchedAt: new Date().toISOString(), period, status: "incomplete", coverage: { complete: false }, articles: [], issues: [] };
  snapshot.status = "incomplete";
  snapshot.issues.push({ code: "collection_failed", message: error.message });
} finally {
  try { await cleanup(); } catch (error) {
    snapshot.status = "incomplete"; snapshot.issues.push({ code: "cleanup_failed", message: error.message });
  }
}
joined ??= { schemaVersion: 1, generatedAt: new Date().toISOString(), status: "incomplete", issues: ["metrics_unavailable"], articles: [] };
if (snapshot.status !== "pass") joined.status = "incomplete";
const stamp = snapshot.fetchedAt.replaceAll(/[:.]/g, "-");
writeJson(`${period.start}_${period.end}_${stamp}.json`, snapshot);
writeJson("latest.json", snapshot); // latest attempt, including failures; never silently show old success.
writeJson("cover-metrics-latest.json", joined);
writeAtomic("cover-metrics-latest.csv", coverMetricsCsv(joined));
console.log(JSON.stringify({ status: snapshot.status, period: snapshot.period, coverage: snapshot.coverage,
  totals: snapshot.totals, issues: snapshot.issues, coverJoin: joined.status, coverIssues: joined.issues,
  knownIncomplete: acceptedNoteGap(snapshot, joined), outputDir }, null, 2));
// 認証付き計測が受け入れている既知の欠け (acceptedNoteGap) だけなら失敗に数えない。それ以外は従来どおり 2
process.exitCode = noteMetricsExitCode(snapshot, joined);
