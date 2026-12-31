import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  MAX_DISPATCHES,
  MAX_KEYS_PER_RUN,
  MAX_KEY_CHARS,
  MAX_REDISPATCH,
  chunkKeys,
  dataRefreshDispatchArgs,
  hasStoredValuesOnR2,
  mapConcurrent,
  partitionNewMetrics,
  r2WriteWorkflowPaths,
  runNewMetricIngest,
  waitForR2WriteSlot,
} from "../ingest-new-metrics.mjs";

/**
 * 守る意図: develop のコードで本番 R2 へ書くのは、まだ観測値の無い新しい指標だけにする。
 * 値のある指標を通すと、本番の観測値の正本をマージ前の定義で書き換える (オーナーの承認が要る経路になる)。
 * 取り込めない指標 (無効・都道府県の値なし・退役・e-Stat 以外) を通すと data-refresh の検査で束ごと落ちる。
 */
const CONFIGS = {
  "new-a": { isActive: true, entities: ["prefecture"], source: { kind: "estat" } },
  "new-kakei": { isActive: true, entities: ["prefecture", "city"], source: { kind: "kakei-chousa" } },
  stored: { isActive: true, entities: ["prefecture"], source: { kind: "estat" } },
  inactive: { isActive: false, entities: ["prefecture"], source: { kind: "estat" } },
  "city-only": { isActive: true, entities: ["city"], source: { kind: "estat" } },
  gone: { isActive: true, entities: ["prefecture"], source: { kind: "estat" } },
  external: { isActive: true, entities: ["prefecture"], source: { kind: "external" } },
};

function lookup(stored = new Set(["stored"])) {
  return {
    metric: (key) => CONFIGS[key],
    isGone: (key) => key === "gone",
    hasStoredValues: async (key) => stored.has(key),
  };
}

test("新しい指標だけを取り込みに回し、外す指標には理由を付ける", async () => {
  const plan = await partitionNewMetrics(
    ["stored", "new-a", "inactive", "city-only", "gone", "external", "unknown", "new-kakei", "Bad_Key", "new-a"],
    lookup(),
  );
  assert.deepEqual(plan.eligible, ["new-a", "new-kakei"]);
  assert.deepEqual(Object.fromEntries(plan.skipped.map(({ key, reason }) => [key, reason])), {
    "Bad_Key": "指標の key の形ではない",
    "city-only": "都道府県の値を持たない",
    external: "e-Stat から取る指標ではない",
    gone: "退役 (410) の key",
    inactive: "有効な指標ではない",
    stored: "R2 に観測値がある (新しい指標ではない)",
    unknown: "有効な指標ではない",
  });
});

test("1 回の起動は data-refresh の ranking の範囲の上限 1500 件に収める", () => {
  assert.equal(MAX_KEYS_PER_RUN, 1500);
  // 入口の検査 (data-refresh.yml) が同じ数で止めないと、起動した束がすべて入口で落ちる
  const workflow = readFileSync(new URL("../../../../../.github/workflows/data-refresh.yml", import.meta.url), "utf8");
  assert.ok(workflow.includes(`keys.length > ${MAX_KEYS_PER_RUN} ||`));
  const keys = Array.from({ length: 3001 }, (_, i) => `k-${i}`);
  assert.deepEqual(chunkKeys(keys).map((chunk) => chunk.length), [1500, 1500, 1]);
  // 1 束の key をつないだ長さは workflow_dispatch の入力の上限 (65,535 文字) を超えない
  const long = Array.from({ length: 1500 }, (_, i) => `${"k".repeat(60)}-${i}`);
  const chunks = chunkKeys(long);
  assert.ok(chunks.length > 1 && chunks.every((chunk) => chunk.join(",").length <= MAX_KEY_CHARS));
  assert.deepEqual(chunks.flat(), long);
});

test("R2 の観測値の有無は HEAD の 200 と 404 だけで決め、それ以外は判定できないので止める", async () => {
  const urls = [];
  const fake = (status) => async (url, init) => {
    urls.push([url, init.method]);
    return { status };
  };
  assert.equal(await hasStoredValuesOnR2("new-a", fake(200)), true);
  assert.equal(await hasStoredValuesOnR2("new-a", fake(404)), false);
  await assert.rejects(hasStoredValuesOnR2("new-a", fake(503)), /HTTP 503/);
  assert.match(urls[0][0], /\/app\/stats\/new-a\/values\.json$/);
  assert.equal(urls[0][1], "HEAD");
});

/** data-refresh の run を模す。conclusions は起動の順の結論、fail は含まれると失敗にする key */
function fakeRuns({ conclusions = [], fail = new Set(), storeOnFailure = false } = {}) {
  const stored = new Set();
  const dispatched = [];
  let next = 0;
  return {
    stored,
    dispatched,
    deps: {
      hasStoredValues: async (key) => stored.has(key),
      dispatch: async (keys) => {
        dispatched.push(keys);
        return String(dispatched.length);
      },
      waitRun: async (runId) => {
        const keys = dispatched[Number(runId) - 1];
        const scripted = conclusions[next++];
        const conclusion = scripted ?? (keys.some((key) => fail.has(key)) ? "failure" : "success");
        if (conclusion === "success" || (storeOnFailure && conclusion === "failure")) for (const key of keys) stored.add(key);
        return conclusion;
      },
    },
  };
}

test("束は 1 本ずつ起動し、全件が成功すれば取り込み済みとして返す", async () => {
  const keys = Array.from({ length: 1510 }, (_, i) => `k-${String(i).padStart(4, "0")}`);
  const runs = fakeRuns();
  const result = await runNewMetricIngest(keys, runs.deps);
  assert.deepEqual(runs.dispatched.map((chunk) => chunk.length), [1500, 10]);
  assert.deepEqual(result.ingested, keys);
  assert.deepEqual(result.failed, []);
});

test("1 件の壊れた指標が束の残りを道連れにしないよう、失敗した束は半分に割って起動し直す", async () => {
  const keys = ["a", "b", "c", "d", "e"];
  const runs = fakeRuns({ fail: new Set(["c"]) });
  const result = await runNewMetricIngest(keys, runs.deps);
  assert.deepEqual(result.failed, ["c"]);
  assert.deepEqual(result.ingested, ["a", "b", "d", "e"]);
  assert.deepEqual(runs.dispatched, [["a", "b", "c", "d", "e"], ["a", "b", "c"], ["a", "b"], ["c"], ["d", "e"]]);
});

test("取り消された束 (r2-write の待ち枠を後の run に奪われた) は割らずに同じ束を起動し直す", async () => {
  const runs = fakeRuns({ conclusions: ["cancelled", "cancelled"] });
  const result = await runNewMetricIngest(["a", "b"], runs.deps);
  assert.deepEqual(runs.dispatched, [["a", "b"], ["a", "b"], ["a", "b"]]);
  assert.deepEqual(result.ingested, ["a", "b"]);
});

test("取り消しが上限を超えたら失敗と同じく割って進め、無限に起動し直さない", async () => {
  const runs = fakeRuns({ conclusions: Array(MAX_REDISPATCH + 1).fill("cancelled").concat(["cancelled", "cancelled"]) });
  const result = await runNewMetricIngest(["a", "b"], runs.deps);
  assert.equal(runs.dispatched.length, MAX_REDISPATCH + 1 + 2 + 2);
  assert.ok(runs.dispatched.length <= MAX_DISPATCHES);
  assert.deepEqual(result.ingested, ["a", "b"]);
});

test("失敗した run が観測値だけ上げた指標は、次の束から外して報告する (develop のコードで上書きしない)", async () => {
  const runs = fakeRuns({ fail: new Set(["b"]), storeOnFailure: true });
  const result = await runNewMetricIngest(["a", "b"], runs.deps);
  assert.deepEqual(runs.dispatched, [["a", "b"]]);
  assert.deepEqual(result.storedByFailedRun, ["a", "b"]);
  assert.deepEqual(result.ingested, []);
});

test("起動の本数に上限を置き、残りは次の機会に回したと返す", async () => {
  const keys = Array.from({ length: MAX_KEYS_PER_RUN * (MAX_DISPATCHES + 2) }, (_, i) => `k-${String(i).padStart(4, "0")}`);
  const runs = fakeRuns();
  const result = await runNewMetricIngest(keys, runs.deps);
  assert.equal(runs.dispatched.length, MAX_DISPATCHES);
  assert.equal(result.exhausted.length, MAX_KEYS_PER_RUN * 2);
});

test("r2-write の排他に入る workflow を中身から選ぶ (data-refresh・デプロイは入り、ほかは入らない)", () => {
  assert.deepEqual(
    r2WriteWorkflowPaths([
      { path: ".github/workflows/deploy-workers.yml", content: "    concurrency:\n      group: r2-write\n" },
      { path: ".github/workflows/data-refresh.yml", content: "concurrency:\n  group: r2-write\n  cancel-in-progress: false\n" },
      { path: ".github/workflows/ingest-new-metrics.yml", content: "concurrency:\n  group: ingest-new-metrics\n" },
      { path: ".github/workflows/r2-write-docs.yml", content: "group: r2-writer\n" },
    ]),
    [".github/workflows/data-refresh.yml", ".github/workflows/deploy-workers.yml"],
  );
});

test("待っている r2-write の run (デプロイなど) を取り消さないよう、待ちが消えるまで起動しない", async () => {
  const seen = [[".github/workflows/deploy-workers.yml", ".github/workflows/other.yml"], [".github/workflows/deploy-workers.yml"], [".github/workflows/other.yml"]];
  let sleeps = 0;
  const free = await waitForR2WriteSlot({
    pendingRunPaths: async () => seen.shift() ?? [],
    r2WritePaths: [".github/workflows/deploy-workers.yml"],
    sleepMinute: async () => { sleeps++; },
  });
  assert.equal(free, true);
  assert.equal(sleeps, 2);
});

test("待ち枠が上限まで空かなければ、起動せずに残りを次の機会に回す", async () => {
  const free = await waitForR2WriteSlot({
    pendingRunPaths: async () => [".github/workflows/deploy-workers.yml"],
    r2WritePaths: [".github/workflows/deploy-workers.yml"],
    sleepMinute: async () => {},
    maxMinutes: 3,
  });
  assert.equal(free, false);
  const runs = fakeRuns();
  const result = await runNewMetricIngest(["a", "b"], { ...runs.deps, waitForSlot: async () => false });
  assert.deepEqual(runs.dispatched, []);
  assert.deepEqual(result.exhausted, ["a", "b"]);
});

test("data-refresh は develop のコード・都道府県ランキングの範囲・実書き込みで起動する (範囲を広げると develop の派生が本番に出る)", () => {
  const args = dataRefreshDispatchArgs(["a", "b"], "owner/repo");
  const fields = Object.fromEntries(args.flatMap((arg, i) => (args[i - 1] === "-f" ? [arg.split("=")] : [])));
  assert.deepEqual(args.slice(0, 7), ["workflow", "run", "data-refresh.yml", "--repo", "owner/repo", "--ref", "develop"]);
  assert.deepEqual(fields, { metric: "a,b", snapshot_scope: "ranking", dry_run: "false", source_ref: "develop" });
});

test("並べて確かめても鍵と結果の対応を崩さず、1 件でも判定できなければ全体を止める", async () => {
  const items = Array.from({ length: 53 }, (_, index) => index);
  let running = 0;
  let peak = 0;
  const doubled = await mapConcurrent(items, async (item) => {
    peak = Math.max(peak, ++running);
    await new Promise((resolve) => setTimeout(resolve, (53 - item) % 7));
    running--;
    return item * 2;
  }, 5);
  assert.deepEqual(doubled, items.map((item) => item * 2));
  assert.equal(peak, 5);
  await assert.rejects(mapConcurrent(items, async (item) => { if (item === 9) throw new Error("HTTP 500"); }), /HTTP 500/);
});
