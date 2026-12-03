#!/usr/bin/env node
/**
 * workflow-catalog.mjs — 全 GitHub Actions workflow の定義・直近の実行結果・cron の健全性を 1 ファイルにまとめる (2026-10-01、2026-12-03 に健全性を統合)。
 *
 * CI の実行の事実はこの 1 ファイル (.local/ci/workflows.json) だけが持つ。正本は GitHub (yml と実行の履歴) で、ここはそこから作り直す手元の写し。
 * 起動のたびに中身が変わるので git に置かない (コミットすると管理画面を開くたびに差分が出る)。
 * 管理画面 /ops/workflows が読む (管理画面は子プロセスを起動しない契約なので、gh はここで呼ぶ)。
 * `npm run admin` の前 (preadmin) にも走るが、失敗しても管理画面の起動は止めない。
 * 週次レビューの CI の健全性 (weekly-audits/ci-health.sh) は --strict で呼び、cron の異常があれば exit 1 にする。
 *
 *   node .claude/scripts/ci/workflow-catalog.mjs                 # .local/ci/workflows.json を書く
 *   node .claude/scripts/ci/workflow-catalog.mjs --runs 10 --schedule-runs 12 --min-streak 2
 *   node .claude/scripts/ci/workflow-catalog.mjs --strict        # 書いたあと、cron の異常・取得の失敗があれば exit 1
 *
 * 定義 (起動条件・cron・説明) は .github/workflows/*.yml、状態 (有効/無効) と実行結果は gh から取る。
 * runs は全イベントの直近 N 回 (画面の履歴)。cron の健全性 (health) は schedule の実行だけを別に取って判定する
 * (push・手動の実行が履歴の枠を押し出して cron の死活を隠さないため)。判定は workflow-health-core.mjs が単一の実装:
 * 30 分以上走って取り消された run は失敗、SCHEDULE_CONTRACTS の予定枠に起動していなければ異常。
 * 画面の連続失敗 (summarizeRuns) は全イベントの run を数え、cancelled / skipped は失敗に数えない。health の連続失敗は schedule の run だけを数える。
 */
import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { createRequire } from "node:module";

import { evaluateWorkflow, formatReport, isScheduled } from "../lib/workflow-health-core.mjs";

const run = promisify(execFile);
const require = createRequire(import.meta.url);
const yaml = require("js-yaml");

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
/** 管理画面 (apps/admin/lib/server/workflows.ts の WORKFLOW_CATALOG) が読む置き場。両方を同時に変える */
export const OUT = ".local/ci/workflows.json";
const WORKFLOW_DIR = ".github/workflows";
const CONCURRENCY = 8;
const RUN_FIELDS = "databaseId,createdAt,conclusion,status,event,url,headBranch";
const SCHEDULE_RUN_FIELDS = `${RUN_FIELDS},startedAt,updatedAt`;
const DEFAULT_REPO = "uruhayato373/stats47";

/** cron (UTC) を日本時間の読める形にする。分・時が数値のものだけ換算し、それ以外は原文 */
export function cronToJst(cron) {
  const [min, hour, dom, mon, dow] = cron.trim().split(/\s+/);
  if (!/^\d+$/.test(min) || !/^\d+$/.test(hour)) return `${cron} (UTC)`;
  let h = Number(hour) + 9;
  const nextDay = h >= 24;
  h %= 24;
  const time = `${String(h).padStart(2, "0")}:${min.padStart(2, "0")}`;
  const shift = (v, max, base) => (/^\d+$/.test(v) ? String(((Number(v) - base + 1) % max) + base) : v);
  const DOW = ["日", "月", "火", "水", "木", "金", "土"];
  const d = nextDay ? shift(dom, 31, 1) : dom;
  const w = /^[\d,]+$/.test(dow) ? dow.split(",").map((x) => (nextDay ? shift(x, 7, 0) : x)).join(",") : dow;
  if (d === "*" && w === "*") return `毎日 ${time}`;
  if (d === "*" && /^[\d,]+$/.test(w)) return `毎週${w.split(",").map((x) => DOW[Number(x) % 7]).join("・")} ${time}`;
  if (/^\d+$/.test(d) && w === "*") return `毎月 ${d} 日 ${time}${mon === "*" ? "" : ` (${mon} 月)`}`;
  return `${cron} (UTC)`;
}

/** 冒頭のコメントから説明の 1 行目を取る (name の次の行から) */
export function purposeOf(text) {
  for (const line of text.split("\n")) {
    if (/^on:|^"?on"?:/.test(line)) break;
    const m = line.match(/^#\s*(.+?)\s*$/);
    if (m && !/^[-─━=]+$/.test(m[1])) return m[1];
  }
  return null;
}

/** 新しい順の実行から、直近の結果・最後の成功・連続失敗・成功率を出す */
export function summarizeRuns(runs) {
  const done = runs.filter((r) => r.status === "completed" && !["cancelled", "skipped"].includes(r.conclusion));
  let failureStreak = 0;
  for (const r of done) {
    if (r.conclusion === "success") break;
    failureStreak += 1;
  }
  const success = done.filter((r) => r.conclusion === "success");
  return {
    last: runs[0] ?? null,
    lastSuccessAt: success[0]?.createdAt ?? null,
    failureStreak,
    successRate: done.length ? success.length / done.length : null,
    inspected: runs.length,
  };
}

/** gh run list の schedule の実行を workflow-health-core の run の形にする (event と時刻を判定層まで保つ) */
export function toHealthRuns(ghRuns) {
  return ghRuns.map((r) => ({
    id: r.databaseId,
    event: r.event,
    conclusion: r.conclusion,
    createdAt: r.createdAt,
    runStartedAt: r.startedAt,
    updatedAt: r.updatedAt,
  }));
}

/** 1 workflow の cron の健全性 (workflow を除いた evaluateWorkflow の結果)。scheduleRuns は新しい順 */
export function healthOf(file, scheduleRuns, { nowMs, minStreak }) {
  const { workflow: _workflow, ...health } = evaluateWorkflow(file, toHealthRuns(scheduleRuns), { nowMs, minStreak });
  return health;
}

/** 台帳の workflows から異常な cron と、健全とみなせない取得失敗を数える (strict の判定と週次レビューの報告) */
export function judgeHealth(workflows, errors) {
  const results = workflows.filter((w) => w.health).map((w) => ({ workflow: w.file, ...w.health }));
  const unhealthy = results
    .filter((r) => r.unhealthy)
    .sort((a, b) => b.failureStreak - a.failureStreak || a.workflow.localeCompare(b.workflow));
  const scheduledFiles = new Set(workflows.filter((w) => w.schedules.length > 0).map((w) => w.file));
  const fetchErrors = errors.filter((e) => e.kind === "schedule" && scheduledFiles.has(e.file));
  return { checked: results.length, results, unhealthy, fetchErrors, ok: unhealthy.length === 0 && fetchErrors.length === 0 };
}

function definition(file) {
  const text = readFileSync(join(ROOT, WORKFLOW_DIR, file), "utf8");
  const doc = yaml.load(text);
  const on = doc.on ?? doc[true] ?? {};
  const triggers = typeof on === "string" ? [on] : Array.isArray(on) ? on : Object.keys(on);
  const crons = (on.schedule ?? []).map((s) => s.cron);
  return { file, name: doc.name ?? file, purpose: purposeOf(text), scheduled: isScheduled(text), triggers, schedules: crons.map((c) => ({ cron: c, jst: cronToJst(c) })) };
}

async function gh(args) {
  const { stdout } = await run("gh", args, { cwd: ROOT, maxBuffer: 16 * 1024 * 1024 });
  return JSON.parse(stdout);
}

async function pool(items, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

const argValue = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? Number(process.argv[i + 1]) : fallback;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const perWorkflow = argValue("runs", 10);
  const scheduleRuns = argValue("schedule-runs", 12);
  const minStreak = argValue("min-streak", 2);
  const strict = process.argv.includes("--strict");
  const repo = process.env.GITHUB_REPOSITORY ?? DEFAULT_REPO;
  const nowMs = Date.now();
  const files = readdirSync(join(ROOT, WORKFLOW_DIR)).filter((f) => /\.ya?ml$/.test(f)).sort();
  const states = await gh(["workflow", "list", "--all", "-L", "500", "--json", "path,state"]);
  const stateOf = new Map(states.map((s) => [s.path.replace(`${WORKFLOW_DIR}/`, ""), s.state]));
  const errors = [];
  const workflows = await pool(files, async (file) => {
    const { scheduled, ...def } = definition(file);
    let runs = [];
    try {
      runs = await gh(["run", "list", "--workflow", file, "-L", String(perWorkflow), "--json", RUN_FIELDS]);
    } catch (error) {
      errors.push({ file, kind: "runs", error: String(error.message).split("\n")[0] });
    }
    const entry = { ...def, state: stateOf.get(file) ?? "unregistered", runs, ...summarizeRuns(runs) };
    if (!scheduled) return entry;
    try {
      // schedule だけを別に取る。push・手動の実行が枠を埋めても cron の履歴が押し出されない
      const sched = await gh(["run", "list", "--workflow", file, "--event", "schedule", "-L", String(scheduleRuns), "--json", SCHEDULE_RUN_FIELDS]);
      return { ...entry, health: healthOf(file, sched, { nowMs, minStreak }) };
    } catch (error) {
      // 取得できないことを「健全」と混同しない。health を持たせず、strict では失敗として扱う
      errors.push({ file, kind: "schedule", error: String(error.message).split("\n")[0] });
      return entry;
    }
  });
  const verdict = judgeHealth(workflows, errors);
  mkdirSync(dirname(join(ROOT, OUT)), { recursive: true });
  writeFileSync(
    join(ROOT, OUT),
    `${JSON.stringify({ generatedAt: new Date(nowMs).toISOString(), perWorkflow, scheduleRuns, minStreak, errors, workflows }, null, 2)}\n`,
  );
  const failing = workflows.filter((w) => w.last?.conclusion === "failure").length;
  console.log(`workflow catalog: ${workflows.length} 本 (直近が失敗 ${failing}・cron 異常 ${verdict.unhealthy.length}・取得エラー ${errors.length}) → ${OUT}`);
  if (strict) {
    console.log(formatReport({ checked: verdict.checked, unhealthy: verdict.unhealthy, results: verdict.results }, { repoUrl: `https://github.com/${repo}` }));
    if (verdict.fetchErrors.length > 0) {
      console.log(`\n取得できなかった workflow ${verdict.fetchErrors.length} 件 (健全とみなさない):`);
      verdict.fetchErrors.forEach((e) => console.log(`- ${e.file}: ${e.error}`));
    }
    process.exit(verdict.ok ? 0 : 1);
  }
}
