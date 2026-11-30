#!/usr/bin/env node
/**
 * fetch-placement-map.mjs — 週次 workflow の artifact から配置マップ (要約とページ別明細) を `.local/` へ取得する。
 *
 * 読み手 (propose・affiliate-manager) は git の記録ではなくこの取得物を読む。workflow に git への書き戻しの権限を足さず、
 * 週次で更新される値を読むため (2026-11-30 オーナー判断)。生成に失敗した週・1MB 超・8 日より古い取得物は置かずに止める。
 *
 * usage:
 *   node .claude/scripts/ads/fetch-placement-map.mjs    (gh の認証が要る)
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../../config/datasets.mjs";
import {
  PLACEMENT_MAP_ARTIFACT,
  PLACEMENT_MAP_FETCHED_PATH,
  PLACEMENT_MAP_PAGES_DETAIL_PATH,
  PLACEMENT_MAP_WORKFLOW,
  assessPlacementMap,
} from "./lib/placement-map-core.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

const gh = (args) => execFileSync("gh", args, { cwd: ROOT, encoding: "utf8" });

/** 最新の成功 run の artifact を取得し、検査を通った要約だけを `root` の下に置く。 */
export function fetchPlacementMap({ root = ROOT, run = gh, now = new Date() } = {}) {
  const [latest] = JSON.parse(run(["run", "list", "--workflow", PLACEMENT_MAP_WORKFLOW, "--status", "success", "--limit", "1", "--json", "databaseId,createdAt"]));
  if (!latest) throw new Error(`${PLACEMENT_MAP_WORKFLOW} の成功した run が無い`);
  const dir = mkdtempSync(join(tmpdir(), "stats47-placement-map-"));
  try {
    run(["run", "download", String(latest.databaseId), "--name", PLACEMENT_MAP_ARTIFACT, "--dir", dir]);
    // artifact の中の相対パスはリポジトリ root からのパス
    const summary = join(dir, datasetDir("affiliate.audits"), "placement-map-latest.json");
    if (!existsSync(summary)) throw new Error(`run ${latest.databaseId} の artifact に配置マップが無い (build-placement-map の step を確認する)`);
    const result = assessPlacementMap(readFileSync(summary, "utf8"), now);
    if (!result.ok) throw new Error(`run ${latest.databaseId} の配置マップは使えない: ${result.errors.join(" / ")}`);
    const target = join(root, PLACEMENT_MAP_FETCHED_PATH);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(summary, target);
    const detail = join(dir, PLACEMENT_MAP_PAGES_DETAIL_PATH);
    if (existsSync(detail)) copyFileSync(detail, join(root, PLACEMENT_MAP_PAGES_DETAIL_PATH));
    return { runId: latest.databaseId, path: PLACEMENT_MAP_FETCHED_PATH, bytes: result.bytes, generatedAt: result.generatedAt };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function main() {
  const result = fetchPlacementMap();
  console.log(`placement-map ← run ${result.runId} (generatedAt ${result.generatedAt} / ${result.bytes} バイト) → ${result.path}`);
}
