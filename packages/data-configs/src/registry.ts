/**
 * 全指標の定義 (METRICS_REGISTRY)。
 *
 * 定義は `data/metrics/<key>.ts` に 1 件 1 ファイルで置き、`registry-source.ts` (自動生成) が並べる。1.8 万件を 1 つずつ
 * import すると、読むたびに 20〜30 秒かかり、macOS では開けるファイル数の上限を超えて落ちる (2026-12-31 実測)。
 * そのため 1 本にまとめた控えを `node_modules/.cache` に置いて読む。元のファイルの更新時刻か大きさが控えと違えば作り直す。
 *
 * 本番の Worker では、`apps/web/webpack/pack-metric-registry-loader.cjs` がこのファイルを圧縮した定義に置き換える。
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { MetricConfig, MetricRegistry } from "./types";

const SOURCE = "packages/data-configs/src/registry-source.ts";

/** バンドラが import.meta.url を仮想のパスに変えることがあるので、実体が無ければ起動ディレクトリから親をたどる */
function findRepoRoot(): string {
  const starts = [process.cwd()];
  if (import.meta.url.startsWith("file:")) starts.unshift(dirname(fileURLToPath(import.meta.url)));
  for (const start of starts) {
    for (let dir = start; ; dir = dirname(dir)) {
      if (existsSync(join(dir, SOURCE))) return dir;
      if (dir === dirname(dir)) break;
    }
  }
  throw new Error(`${SOURCE} が見つかりません (探した場所: ${starts.join(", ")})`);
}

function readFreshCache(file: string): readonly MetricConfig[] | null {
  if (!existsSync(file)) return null;
  const text = readFileSync(file, "utf8");
  const split = text.indexOf("\n");
  const inputs = JSON.parse(text.slice(0, split)) as [path: string, mtimeMs: number, size: number][];
  const fresh = inputs.every(([path, mtimeMs, size]) => {
    const now = statSync(path, { throwIfNoEntry: false });
    return now?.mtimeMs === mtimeMs && now.size === size;
  });
  return fresh ? (JSON.parse(text.slice(split + 1)) as MetricConfig[]) : null;
}

function loadMetrics(): readonly MetricConfig[] {
  const root = findRepoRoot();
  const id = createHash("sha256").update(root).digest("hex").slice(0, 12);
  const file = join(root, "node_modules/.cache/stats47", `metrics-registry-${id}.json`);
  const cached = readFreshCache(file);
  if (cached) return cached;
  execFileSync(process.execPath, [join(root, "packages/data-configs/scripts/pack-registry.mjs"), join(root, SOURCE), file], {
    env: { ...process.env, NODE_OPTIONS: "" },
    stdio: ["ignore", "ignore", "inherit"],
  });
  const built = readFreshCache(file);
  if (!built) throw new Error(`指標の定義をまとめている間に元のファイルが変わりました (${file})。もう一度実行してください`);
  return built;
}

export const METRICS_REGISTRY: MetricRegistry = Object.fromEntries(loadMetrics().map((metric) => [metric.key, metric]));

export function getMetricConfig(key: string): MetricConfig | undefined {
  return METRICS_REGISTRY[key];
}

export function listAllMetrics(): MetricConfig[] {
  return Object.values(METRICS_REGISTRY);
}
