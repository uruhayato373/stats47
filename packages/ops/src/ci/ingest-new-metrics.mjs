#!/usr/bin/env node
/**
 * develop に入った新しい指標の定義を、リリースの前に R2 へ取り込む (ingest-new-metrics.yml の本体)。
 *
 * なぜ要るか: 指標の定義を main に入れてから値を取り込むと、1 回目のデプロイの時点では値も公開の一覧 (KNOWN) も無く、
 * ページは 410 のままになる。値の取り込みと一覧の作り直しを終えてもう 1 回デプロイして、やっと公開になる
 * (2026-12-20〜21 の 188 件・184 件はこの 2 回のデプロイで出した)。develop の段階で値を入れ、一覧を develop に記録しておけば、
 * 定義を含む 1 回のリリースで公開まで届く。
 *
 * 取り込むのは「新しい」指標だけ: 有効・都道府県の値を持つ・退役 (410) でない・e-Stat (家計調査を含む) から取る・
 * R2 にまだ観測値 (statsR2Key の values.json) が無い。値がある指標を develop のコードで取り直すと、
 * 本番の観測値の正本をマージ前の定義で書き換えることになるので、ここでは扱わない (リリース後の取り込みが main のコードで扱う)。
 * data-refresh.yml の source_ref=develop も同じ判定 (assert-new) を通し、R2 の上書きの止めを強制にして二重に守る。
 *
 * 進め方: 1500 件ずつ data-refresh を 1 本ずつ起動して終わりを待つ。r2-write の待ち枠は 1 本だけで、後から来た run が
 * 待っている run を黙って取り消す (memory feedback_r2_write_pending_replaced)。並べて起動しない。
 * - 成功: 次の束へ。
 * - 取り消し: 同じ束を起動し直す (上限あり)。
 * - 失敗: data-refresh の ranking の範囲は 1 件でも取得に落ちると何も上げないので、束を半分に割って起動し直す。
 *   1 件の束が落ちたら、その指標は取り込めなかったとして報告する (公開の一覧に入らないので 410 のまま。値の無いページは出ない)。
 * - 起動し直す前に R2 を見直し、値が入った指標 (失敗した run が観測値だけ上げた等) は束から外して報告する。
 * - 起動の前に、r2-write を使う workflow の待ち (pending) の run が無くなるまで待つ。待っている run があるときに起動すると、
 *   その run (デプロイなど) を取り消してしまう。待ち枠が空かないまま上限を過ぎたら、取り消さずに残りを次の機会に回す。
 *
 * 鍵の一覧は --keys-file でも渡せる。Linux は引数・環境変数 1 つを 128KB までしか受けず、約 1.2 万件 (465KB) だと起動できない。
 *
 * 使い方 (registry を読むので tsx で動かす):
 *   npx tsx packages/ops/src/ci/ingest-new-metrics.mjs plan --keys a,b        # 取り込める指標と外す理由を JSON で出す
 *   npx tsx packages/ops/src/ci/ingest-new-metrics.mjs assert-new --keys a,b  # 1 件でも外れたら exit 1 (data-refresh の入口)
 *   npx tsx packages/ops/src/ci/ingest-new-metrics.mjs run --keys a,b         # 取り込みを進める (GH_TOKEN と GITHUB_REPOSITORY が要る)
 * 正典: .claude/rules/metric-config-standards.md「取り込みの確かめと反映」
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { datasetPath } from "../../../../config/datasets.mjs";
import { R2_PUBLIC_ORIGIN, statsR2Key } from "../../../r2-storage/mirror/r2-keys.mjs";

/**
 * data-refresh の ranking の範囲が 1 回に受け付ける件数の上限 (data-refresh.yml の検査と同じ)。
 * 1 回の起動には件数によらない検査と全件の作り直しが約 12 分ある (2026-12-31 実測。50 件の束で全体 27 分)。
 * 500 件の束は 52 分で、件数によらない点検と一覧の作り直しが約 16 分あったので 1500 件にした。検査は減らしていない。
 */
export const MAX_KEYS_PER_RUN = 1500;
/** 1 束の key をつないだ長さの上限。workflow_dispatch の入力は合計 65,535 文字までで、超えると HTTP 422 になる */
export const MAX_KEY_CHARS = 60000;
/** 取り消された束を起動し直す回数の上限 */
export const MAX_REDISPATCH = 3;
/** 1 回の取り込みで起動する data-refresh の本数の上限 (束を割り続けて止まらなくなるのを防ぐ) */
export const MAX_DISPATCHES = 40;
/** r2-write の待ち枠が空くのを待つ上限 (分)。全範囲の data-refresh は 180 分まで走る */
export const MAX_SLOT_WAIT_MINUTES = 200;

const METRIC_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const INGESTABLE_SOURCES = new Set(["estat", "kakei-chousa"]);

/**
 * 取り込めない理由 (取り込めるなら null)。
 * @param {string} key
 * @param {{ metric: (key: string) => any, isGone: (key: string) => boolean, hasStoredValues: (key: string) => Promise<boolean> }} lookup
 */
export async function ineligibleReason(key, lookup) {
  if (!METRIC_KEY.test(key)) return "指標の key の形ではない";
  const config = lookup.metric(key);
  if (!config?.isActive) return "有効な指標ではない";
  if (!config.entities?.includes("prefecture")) return "都道府県の値を持たない";
  if (lookup.isGone(key)) return "退役 (410) の key";
  if (!INGESTABLE_SOURCES.has(config.source?.kind)) return "e-Stat から取る指標ではない";
  if (await lookup.hasStoredValues(key)) return "R2 に観測値がある (新しい指標ではない)";
  return null;
}

/** keys を取り込めるものと外すもの (理由付き) に分ける。重複は 1 つにする */
export async function partitionNewMetrics(keys, lookup) {
  const eligible = [];
  const skipped = [];
  const unique = [...new Set(keys)].sort();
  const reasons = await mapConcurrent(unique, (key) => ineligibleReason(key, lookup));
  for (const [index, key] of unique.entries()) {
    const reason = reasons[index];
    if (reason) skipped.push({ key, reason });
    else eligible.push(key);
  }
  return { eligible, skipped };
}

/** R2 への HEAD を並べて送る本数。1.2 万件を 1 件ずつ確かめると 20 分ほどかかる */
const CHECK_CONCURRENCY = 20;

/** 順番を保ったまま、決めた本数ずつ並べて処理する。1 件でも投げたら全体を止める */
export async function mapConcurrent(items, fn, concurrency = CHECK_CONCURRENCY) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

export function chunkKeys(keys, size = MAX_KEYS_PER_RUN) {
  const chunks = [];
  let length = 0;
  for (const key of keys) {
    const current = chunks.at(-1);
    if (!current || current.length >= size || length + key.length + 1 > MAX_KEY_CHARS) {
      chunks.push([key]);
      length = key.length;
    } else {
      current.push(key);
      length += key.length + 1;
    }
  }
  return chunks;
}

/** workflow のファイルの中身から、r2-write の排他に入るものの path を選ぶ */
export function r2WriteWorkflowPaths(files) {
  return files.filter(({ content }) => /\bgroup:\s*r2-write\b/.test(content)).map(({ path }) => path).sort();
}

/**
 * r2-write を使う workflow に待ち (pending) の run が無くなるまで待つ。空いたら true、上限を過ぎたら false。
 * @param {{ pendingRunPaths: () => Promise<string[]>, r2WritePaths: string[], sleepMinute: () => Promise<void>, maxMinutes?: number, log?: (line: string) => void }} deps
 */
export async function waitForR2WriteSlot({ pendingRunPaths, r2WritePaths, sleepMinute, maxMinutes = MAX_SLOT_WAIT_MINUTES, log = () => {} }) {
  const watched = new Set(r2WritePaths);
  for (let minute = 0; minute <= maxMinutes; minute++) {
    const waiting = (await pendingRunPaths()).filter((path) => watched.has(path));
    if (waiting.length === 0) return true;
    if (minute === 0 || minute % 15 === 0) log(`r2-write の待ち枠に ${waiting.join(", ")} がいるので起動を待つ (${minute} 分)`);
    if (minute < maxMinutes) await sleepMinute();
  }
  return false;
}

/**
 * 取り込みを進める。dispatch は data-refresh を起動して run の id を返し、waitRun は run の結論
 * (success / failure / cancelled など) を返す。
 *
 * @param {string[]} keys 取り込める指標 (partitionNewMetrics の eligible)
 * @param {{
 *   hasStoredValues: (key: string) => Promise<boolean>,
 *   dispatch: (keys: string[]) => Promise<string>,
 *   waitRun: (runId: string) => Promise<string>,
 *   waitForSlot?: () => Promise<boolean>,
 *   log?: (line: string) => void,
 * }} deps
 */
export async function runNewMetricIngest(keys, { hasStoredValues, dispatch, waitRun, waitForSlot = async () => true, log = () => {} }) {
  const queue = chunkKeys(keys).map((chunk) => ({ keys: chunk, redispatch: 0 }));
  const result = { ingested: [], failed: [], storedByFailedRun: [], runs: [], exhausted: [] };
  while (queue.length > 0) {
    const item = queue.shift();
    if (result.runs.length >= MAX_DISPATCHES) {
      result.exhausted.push(...item.keys, ...queue.flatMap((rest) => rest.keys));
      log(`起動の上限 ${MAX_DISPATCHES} 本に達したので、残り ${result.exhausted.length} 件を次の機会に回す`);
      break;
    }
    // 前の run (失敗・取り消し) が観測値だけ上げた指標は、次の run で「新しい指標」に当たらず assert-new で止まる。束から外して報告する
    const pending = [];
    const stored = await mapConcurrent(item.keys, hasStoredValues);
    for (const [index, key] of item.keys.entries()) {
      if (stored[index]) result.storedByFailedRun.push(key);
      else pending.push(key);
    }
    if (pending.length === 0) continue;
    if (!(await waitForSlot())) {
      result.exhausted.push(...pending, ...queue.flatMap((rest) => rest.keys));
      log(`r2-write の待ち枠が空かないので、ほかの run を取り消さずに残り ${result.exhausted.length} 件を次の機会に回す`);
      break;
    }
    const runId = await dispatch(pending);
    const conclusion = await waitRun(runId);
    result.runs.push({ runId, keys: pending, conclusion });
    log(`data-refresh run ${runId}: ${conclusion} (${pending.length} 件)`);
    if (conclusion === "success") {
      result.ingested.push(...pending);
    } else if (conclusion === "cancelled" && item.redispatch < MAX_REDISPATCH) {
      queue.unshift({ keys: pending, redispatch: item.redispatch + 1 });
    } else if (pending.length > 1) {
      const half = Math.ceil(pending.length / 2);
      queue.unshift({ keys: pending.slice(0, half), redispatch: 0 }, { keys: pending.slice(half), redispatch: 0 });
    } else {
      result.failed.push(...pending);
    }
  }
  for (const list of [result.ingested, result.failed, result.storedByFailedRun, result.exhausted]) list.sort();
  return result;
}

/** R2 の公開の URL に HEAD を送り、観測値があるか確かめる。200/404 以外は判定できないので止める */
export async function hasStoredValuesOnR2(key, fetchImpl = fetch) {
  const url = `${R2_PUBLIC_ORIGIN}/${statsR2Key(key, "prefecture")}`;
  const res = await fetchImpl(url, { method: "HEAD" });
  if (res.status === 200) return true;
  if (res.status === 404) return false;
  throw new Error(`R2 の観測値の有無を確かめられない (HTTP ${res.status}): ${key}`);
}

async function registryLookup() {
  const { getMetricConfig } = await import("@stats47/data-configs");
  const gone = new Set(JSON.parse(readFileSync(datasetPath("site.gone-ranking-keys"), "utf8")).keys.map(({ key }) => key));
  return { metric: (key) => getMetricConfig(key), isGone: (key) => gone.has(key), hasStoredValues: (key) => hasStoredValuesOnR2(key) };
}

function pendingRunPathsOnGitHub(repo) {
  const out = gh(["api", "--method", "GET", `repos/${repo}/actions/runs`, "-f", "status=pending", "-f", "per_page=100", "--jq", "[.workflow_runs[].path]"]);
  return JSON.parse(out || "[]");
}

function r2WritePathsInRepo() {
  const dir = ".github/workflows";
  return r2WriteWorkflowPaths(readdirSync(dir).filter((name) => /\.ya?ml$/.test(name))
    .map((name) => ({ path: `${dir}/${name}`, content: readFileSync(`${dir}/${name}`, "utf8") })));
}

function gh(args) {
  return execFileSync("gh", args, { encoding: "utf8" }).trim();
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** data-refresh を develop のコードで、都道府県ランキングの範囲だけ実際に書き込む形で起動する gh の引数 */
export function dataRefreshDispatchArgs(keys, repo) {
  return ["workflow", "run", "data-refresh.yml", "--repo", repo, "--ref", "develop",
    "-f", `metric=${keys.join(",")}`, "-f", "snapshot_scope=ranking", "-f", "dry_run=false", "-f", "source_ref=develop"];
}

/** develop の定義で data-refresh を起動し、その run の id を返す (起動の前の時刻より後に作られた最古の run) */
async function dispatchDataRefresh(keys, repo) {
  const startedAt = new Date(Date.now() - 1000).toISOString().replace(/\.\d+Z$/, "Z");
  gh(dataRefreshDispatchArgs(keys, repo));
  for (let attempt = 0; attempt < 30; attempt++) {
    await sleep(5000);
    const id = gh(["api", "--method", "GET", `repos/${repo}/actions/workflows/data-refresh.yml/runs`,
      "-f", "branch=develop", "-f", "event=workflow_dispatch", "-f", "per_page=20",
      "--jq", `[.workflow_runs[] | select(.created_at >= "${startedAt}")] | min_by(.id) | .id // empty`]);
    if (id) return id;
  }
  throw new Error("起動した data-refresh の run を特定できない (dispatch が届いていない)");
}

async function waitDataRefresh(runId, repo) {
  // 結論は watch の終了コードではなく run の conclusion で読む (取り消しと失敗を分けるため)
  try {
    execFileSync("gh", ["run", "watch", runId, "--repo", repo, "--interval", "60"], { stdio: "ignore" });
  } catch {
    // watch 自体の失敗も conclusion の読み取りで判定する
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    const conclusion = gh(["run", "view", runId, "--repo", repo, "--json", "status,conclusion", "--jq", 'if .status == "completed" then .conclusion else "" end']);
    if (conclusion) return conclusion;
    await sleep(60000);
  }
  return "unknown";
}

function parseKeys(argv) {
  const valueOf = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] ?? "" : "");
  const file = valueOf("--keys-file");
  const raw = file ? readFileSync(file, "utf8") : valueOf("--keys");
  return raw.split(",").map((key) => key.trim()).filter(Boolean);
}

async function main(argv) {
  const [command] = argv;
  const keys = parseKeys(argv);
  const lookup = await registryLookup();
  if (command === "plan" || command === "assert-new") {
    const plan = await partitionNewMetrics(keys, lookup);
    process.stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
    if (command === "assert-new" && (plan.skipped.length > 0 || plan.eligible.length === 0)) {
      for (const { key, reason } of plan.skipped) console.error(`::error::develop のコードで取り込めない指標: ${key} (${reason})`);
      process.exitCode = 1;
    }
    return;
  }
  if (command === "run") {
    const repo = process.env.GITHUB_REPOSITORY;
    if (!repo) throw new Error("GITHUB_REPOSITORY が要る");
    const plan = await partitionNewMetrics(keys, lookup);
    for (const { key, reason } of plan.skipped) console.log(`外す: ${key} (${reason})`);
    const result = await runNewMetricIngest(plan.eligible, {
      hasStoredValues: lookup.hasStoredValues,
      dispatch: (chunk) => dispatchDataRefresh(chunk, repo),
      waitRun: (runId) => waitDataRefresh(runId, repo),
      waitForSlot: () => waitForR2WriteSlot({
        pendingRunPaths: async () => pendingRunPathsOnGitHub(repo),
        r2WritePaths: r2WritePathsInRepo(),
        sleepMinute: () => sleep(60000),
        log: (line) => console.log(line),
      }),
      log: (line) => console.log(line),
    });
    process.stdout.write(`${JSON.stringify({ skipped: plan.skipped, ...result }, null, 2)}\n`);
    if (result.failed.length || result.storedByFailedRun.length || result.exhausted.length) process.exitCode = 1;
    return;
  }
  throw new Error(`使い方: ingest-new-metrics.mjs <plan|assert-new|run> --keys a,b (受け取った: ${command ?? "なし"})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
