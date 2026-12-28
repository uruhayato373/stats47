#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { showLocalPlan } from "../../../packages/ops/src/ci/plan-local-checks.mjs";
import { advance, board, focusFrom, periodReport } from "../../../packages/ops/src/management/growth-queue.mjs";
import { readSignals, summarizeVerdicts } from "../../../packages/ops/src/management/growth-signals.mjs";
import { findOverlaps, latestWeek, readPageQueries } from "../../../packages/ops/src/gsc/query-overlap.mjs";
import lock from "../../../packages/ops/src/management/file-lock.cjs";
import { addDays, isoWeekOf, isoWeekRange, jstDateOf } from "../../../packages/ops/src/metrics/periods.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const ledger = join(root, datasetPath("agent.growth-queue"));
const today = jstDateOf();
const read = path => readFileSync(path, "utf8");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

function load() {
  const log = JSON.parse(read(ledger));
  if (log.version !== 1 || !Array.isArray(log.events)) throw Error("実行履歴の形式が不正");
  return log;
}

// 週次が月次に優先。未提出なら直近の確定レビューだけを参照。本文からのコマンド実行はしない。
function priorities(type) {
  const dir = join(root, datasetDir("business." + type + "-reviews"));
  const weekly = type === "weekly";
  const pattern = weekly ? /^\d{4}-W\d{2}\.md$/ : /^\d{4}-\d{2}\.md$/;
  const min = weekly ? isoWeekOf(addDays(today, -14)) : addDays(today.slice(0, 7) + "-01", -1).slice(0, 7);
  const max = weekly ? isoWeekOf(today) : today.slice(0, 7);
  const name = readdirSync(dir).filter(f => pattern.test(f) && f >= min && f < max).sort().at(-1);
  return name ? focusFrom(read(join(dir, name))) : [];
}

function metrics(source, week) {
  const path = join(root, datasetDir(source + ".snapshots"), week, "summary.json");
  if (!existsSync(path)) return source + " 未取得";
  const data = JSON.parse(read(path));
  const slice = source === "gsc" ? data.finalized7d : data.jpFinalized7d;
  const k = slice?.kpis;
  const keys = source === "gsc" ? ["clicks", "impressions", "ctr"] : ["sessions", "pageviews"];
  if (data.weekId !== week || !slice?.isFinalized || slice.coverage?.status !== "complete"
      || !keys.every(key => Number.isFinite(k?.[key]))) return source + " 判定不能";
  const values = source === "gsc" ? k.clicks + "/" + k.impressions + " CTR " + (k.ctr * 100).toFixed(2) + "%"
    : "国内 " + k.sessions + "セッション " + k.pageviews + "PV";
  return [source, slice.periodStart, "〜", slice.periodEnd, values].join(" ");
}

// 次の優先工程を選ぶ材料。対象週までに確定した効果判定と、いま残っている件数。期間の実績とは分けて出す。
function material(weeks) {
  for (const week of weeks) {
    const path = join(root, datasetDir("effect.verdicts"), "verdicts-" + week + ".json");
    const verdicts = existsSync(path) ? summarizeVerdicts(JSON.parse(read(path))) : null;
    console.log(week, "効果判定", verdicts ? verdicts.map(v => [v.label, v.count, ...v.ids].join(" ")).join(" / ") || "0件" : "未取得");
  }
  const rows = readSignals(({ dataset, file, source }) => {
    if (source !== "query-overlap") return JSON.parse(read(join(root, datasetDir(dataset), file)));
    const week = latestWeek();
    return { ...findOverlaps(readPageQueries(week)), generatedAt: week };
  });
  for (const r of rows) console.log("残り", r.id, r.label, r.count === null ? "未取得" : r.count + "件 (" + r.at + ")");
}

function report(events, period) {
  const { weeks, changes, closed } = periodReport(events, period);
  console.log(period, "作業実績（JST、公開・効果判定は別）", "期間中の検収", closed.map(r => r.id).join(" ") || "なし");
  for (const e of changes.filter(e => e.action !== "save")) {
    console.log(jstDateOf(e.at), e.id, e.action, e.note, e.commit ?? e.reason ?? e.until ?? "");
  }
  if (period.includes("W")) weeks.unshift(isoWeekOf(addDays(isoWeekRange(period).monday, -7)));
  for (const week of weeks) console.log(week, metrics("gsc", week), "|", metrics("ga4", week));
  material(weeks);
}

function show(events, focus) {
  const { next, resume, blocked, rows } = board(events, today, focus);
  console.log(today, "現在地 / レビュー重点", focus.join(" ") || "指定なし");
  for (const r of rows) console.log(r.id, r.state, r.title, r.note ?? "", r.reason ?? r.commit ?? "");
  if (blocked.length) console.log("実行不能", blocked.join(" "), "解除時は reopen");
  console.log("再開", resume.join(" ") || "なし", "/ 着手可", next.join(" ") || "なし");
}

function run([cmd = "status", id, arg, text, ...rest]) {
  if (cmd === "checks") {
    if (!id || id === "HEAD" || arg !== undefined) throw Error("checks 開始SHA");
    return showLocalPlan(id);
  }
  const focus = [...new Set([...priorities("weekly"), ...priorities("monthly")])];
  if (["status", "review"].includes(cmd)) {
    if (arg || (cmd === "status" && id) || (cmd === "review" && !id)) throw Error("status または review YYYY-Www / YYYY-MM");
    const { events } = load();
    if (cmd === "review") report(events, id);
    return show(events, focus);
  }
  if (cmd === "wait") throw Error("日付待ちは廃止。通常承認・観測を待たず実装し、検収後に done");
  if (!["start", "save", "block", "done", "partial", "reopen"].includes(cmd) || rest.length
      || (text && !["done", "partial", "block"].includes(cmd))) throw Error("start/save/reopen ID メモ | block ID 理由コード 根拠 | done/partial ID SHA 検収根拠");
  const event = { id, action: cmd, note: arg };
  if (cmd === "block") Object.assign(event, { reason: arg, note: text });
  if (cmd === "done" || cmd === "partial") {
    if (!/^[0-9a-f]{7,40}$/.test(arg ?? "")) throw Error("成果を含むコミットのSHAを指定");
    const commit = git("rev-parse", "--verify", arg + "^{commit}");
    git("merge-base", "--is-ancestor", commit, "HEAD");
    Object.assign(event, { commit, note: text });
  }
  lock.withFileLock(ledger, () => {
    const log = load();
    log.events = advance(log.events, { ...event, at: new Date().toISOString() }, focus);
    lock.writeFileAtomic(ledger, JSON.stringify(log, null, 2) + "\n");
    show(log.events, focus);
  });
}

try {
  run(process.argv.slice(2));
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
