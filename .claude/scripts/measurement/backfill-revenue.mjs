#!/usr/bin/env node
/**
 * 収益の明細 (data/revenue/daily) へ、過去の分を入れる。週次の取得 (collect.mjs) と同じ取得・変換の関数を使い、
 * 書き込みは write-revenue-daily.mjs の writeDailyBatch で行う (取り直した範囲は入れ替え)。
 *
 *   node .claude/scripts/measurement/backfill-revenue.mjs kdp [--from YYYY-MM-DD] [--to YYYY-MM-DD]
 *     KDP の「ロイヤリティの見積り」から日付 × 書籍を取る (既定は昨日までの 35 日。画面が選べるのは約 90 日前まで)
 *   node .claude/scripts/measurement/backfill-revenue.mjs note --from-month YYYY-MM
 *     note の販売履歴を月ごとに読み、日 × 記事を書く (直前に refresh-session.mjs note と bootstrap-session.mjs note)
 *   node .claude/scripts/measurement/backfill-revenue.mjs a8
 *     記録済みの A8 のサイト別の月 (data/affiliate/a8-report-log.json の siteSummary) から、発生 0 円の月を書く。ブラウザは開かない
 *
 * ログインが要る取得元 (kdp・note・rakuten) は、オーナーが会話で頼んだときだけ使う
 * (`admin-read-guard.mjs --allow "<依頼の引用>"` の後。.claude/rules/recorded-measurement-first.md)。
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

import { datasetDir } from "../../../config/datasets.mjs";
import { KDP_LISTINGS } from "../../../config/paths.mjs";
import { a8SiteSummaryInput, zeroMonthBatch, zeroRangeBatch } from "../../../packages/ops/src/metrics/asp-daily.mjs";
import { writeDailyBatch } from "../../../packages/ops/src/metrics/write-revenue-daily.mjs";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../../..");
const [source] = process.argv.slice(2);

function report(label, batches, skipped) {
  for (const b of batches) {
    const r = writeDailyBatch(b, { root: ROOT });
    console.log(`[backfill:${label}] ${b.start}〜${b.end} ${r.rows} 行 (${r.months.join(", ")})`);
  }
  for (const reason of skipped) console.log(`[backfill:${label}] 書かなかった: ${reason}`);
}

/**
 * bootstrap-session.mjs が書き出した保存済みセッションで、取得用のブラウザを開く (collect.mjs と同じ経路)。
 * 先に `node .claude/scripts/measurement/bootstrap-session.mjs <source>` を実行しておく。
 */
function prepareSession(name) {
  const bundle = JSON.parse(gunzipSync(Buffer.from(readFileSync(join(ROOT, ".local/authenticated-measurement", `${name}.bootstrap`), "utf8"), "base64")).toString("utf8"));
  if (bundle.source !== name) throw new Error("session_missing");
  const work = mkdtempSync(join(tmpdir(), `stats47-backfill-${name}-`));
  const statePath = join(work, "state.json");
  writeFileSync(statePath, JSON.stringify(bundle.state), { mode: 0o600 });
  process.env.MEASUREMENT_BROWSER_SOURCE = name;
  process.env.MEASUREMENT_BROWSER_STATE_PATH = statePath;
  return { work, cleanup: () => rmSync(work, { recursive: true, force: true }) };
}

async function openContext(name) {
  const { work, cleanup } = prepareSession(name);
  const { measurementContext } = await import("../../../packages/ops/src/measurement/browser-session.mjs");
  const context = await measurementContext(name);
  return { context, work, done: async () => { await context.close(); cleanup(); } };
}

const opt = (flag) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : null;
};

if (source === "kdp") {
  // 「ロイヤリティの見積り」の画面は約 90 日前までしか選べない。それより前の開始日は画面が繰り上げ、
  // 取得の関数が繰り上げた日を期間にする (取っていない日を 0 にしない)。90 日より前は月別の確定ロイヤリティ (sales-ledger.json) だけ
  const { collectKdpReport, kdpDailyRows } = await import("../../../packages/ops/src/measurement/kdp-reports.mjs");
  const { listings } = JSON.parse(readFileSync(join(ROOT, KDP_LISTINGS), "utf8"));
  const { context, work, done } = await openContext("kdp");
  try {
    const page = await context.newPage();
    const observedAt = new Date().toISOString();
    const sales = await collectKdpReport(page, listings, join(work, "royalties.xlsx"), { start: opt("--from"), end: opt("--to") });
    const rows = kdpDailyRows(sales, observedAt);
    if (!rows) throw new Error("円以外のロイヤリティがあるので明細に書かない");
    report("kdp", [{ channel: "kdp", start: sales.period.start, end: sales.period.end, rows, observedAt }], []);
  } finally { await done(); }
} else if (source === "note") {
  // 販売履歴 (dashboard/sales?datespan=YYYYMM) を --from-month から当月まで読む。売上の画面はパスワードの再確認から
  // 約 30 分だけ読めるので、直前に refresh-session.mjs note と bootstrap-session.mjs note を通しておく
  const fromMonth = opt("--from-month");
  if (!/^\d{4}-\d{2}$/.test(fromMonth ?? "")) throw new Error("--from-month YYYY-MM を渡す");
  const { work, cleanup } = prepareSession("note");
  try {
    const output = join(work, "sales.json");
    execFileSync(process.execPath, [join(ROOT, ".claude/scripts/measurement/note-sales.mjs"), output, "--from-month", fromMonth], { cwd: ROOT, stdio: "inherit", timeout: 900000 });
    const result = JSON.parse(readFileSync(output, "utf8"));
    if (result.status !== "pass") throw new Error(`note の売上を読めない: ${result.code}`);
    if (!result.daily) throw new Error(`note の販売履歴を読めない: ${result.dailyCode}`);
    report("note", [{ ...result.daily, observedAt: result.daily.rows[0]?.observedAt ?? new Date().toISOString() }], []);
  } finally { cleanup(); }
} else if (source === "rakuten") {
  // 楽天の管理画面の日別の応答を --from-month から当月まで取る (保存済みの .local/playwright-rakuten-state.json を使う)
  const fromMonth = opt("--from-month");
  if (!/^\d{4}-\d{2}$/.test(fromMonth ?? "")) throw new Error("--from-month YYYY-MM を渡す");
  const months = [];
  const thisMonth = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 7);
  for (let m = fromMonth; m <= thisMonth; ) {
    months.push(m);
    const [y, mo] = m.split("-").map(Number);
    m = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
  }
  const work = mkdtempSync(join(tmpdir(), "stats47-backfill-rakuten-"));
  try {
    const output = join(work, "daily.json");
    execFileSync(process.execPath, [join(ROOT, "packages/ops/src/ads/rakuten-report.mjs"), "--daily-out", output, "--daily-months", months.join(",")], { cwd: ROOT, stdio: "inherit", timeout: 300000 });
    const batch = JSON.parse(readFileSync(output, "utf8"));
    if (!batch) throw new Error("楽天の日別を読めない");
    report("rakuten", [batch], []);
  } finally { rmSync(work, { recursive: true, force: true }); }
} else if (source === "a8" && opt("--range-run")) {
  // A8 の画面は過去の月を指定すると「その月〜当月」の通算を返す (2026-12-02 実測)。fetch-a8-ui-csv.mjs --reports site-summary --month <最初の月>
  // で取った run の CSV から stats47 の行の発生金額を読み、通算 0 円なら範囲の全日を 0 円として書く (CSV の SHA-256 を証跡に残す)
  const dir = join(ROOT, ".local/a8-ui", opt("--range-run"));
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  const unit = manifest.units?.find((u) => u.reportKey === "site-summary");
  const m = /^(\d{4})(\d{2})-(\d{4})(\d{2})$/.exec(unit?.period?.raw ?? "");
  if (!unit || unit.siteScope !== "site-rows" || !m || !/^[a-f0-9]{64}$/.test(unit.sha256 ?? "")) throw new Error("site-summary の run ではない");
  const text = new TextDecoder(unit.encoding === "shift_jis" ? "shift_jis" : "utf-8").decode(readFileSync(unit.rawFile));
  const lines = text.split(/\r?\n/).filter(Boolean).map((l) => l.split(",").map((c) => c.replace(/^"|"$/g, "")));
  const col = lines[0].indexOf("発生金額");
  const rows = lines.slice(1).filter((c) => c[0] === manifest.site);
  if (col < 0 || rows.length !== 1) throw new Error("stats47 の行か発生金額の列が無い");
  const result = zeroRangeBatch({ channel: "a8", startMonth: `${m[1]}-${m[2]}`, endMonth: `${m[3]}-${m[4]}`, occurredYen: Number(rows[0][col]), observedAt: manifest.collectedAt, evidenceSha256: unit.sha256 });
  report("a8", result.batch ? [result.batch] : [], result.reason ? [result.reason] : []);
} else if (source === "a8") {
  const log = JSON.parse(readFileSync(join(ROOT, datasetDir("affiliate.audits"), "a8-report-log.json"), "utf8"));
  const results = (log.siteSummary ?? []).map((row) => zeroMonthBatch(a8SiteSummaryInput(row)));
  report("a8", results.flatMap((r) => (r.batch ? [r.batch] : [])), results.flatMap((r) => (r.reason ? [r.reason] : [])));
} else {
  console.error("使い方: backfill-revenue.mjs <a8>");
  process.exit(2);
}
