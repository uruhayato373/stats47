/**
 * state — search-growth の derived state 入出力 (再生成可能)。
 * 正典: .claude/skills/analytics/search-growth/reference/platform-contract.md。
 * raw snapshot は既存配置を尊重し、ここには normalized/derived のみ置く。
 */
import { isoWeekOf, jstDateOf } from '../../metrics/periods.mjs';
import fs from "node:fs";
import path from "node:path";
import { PROJECT_ROOT } from "./sources.mjs";
import { datasetDir } from "../../../../../config/datasets.mjs";

export const STATE_DIR = path.join(PROJECT_ROOT, datasetDir("search-growth.state"));
export const PATHS = {
  latest: path.join(STATE_DIR, "latest.json"),
  // normalize の写し。CI が R2 state/search-growth/ へ出し、手元は npm run state:pull -- search-growth --latest で live/latest.json に取る
  latestPulled: path.join(STATE_DIR, "live", "latest.json"),
  candidates: path.join(STATE_DIR, "candidates.json"),
  health: path.join(STATE_DIR, "health.json"),
  manifests: path.join(STATE_DIR, "manifests"),
  pastEffects: path.join(STATE_DIR, "past-effects.json"),
};

export function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}
export function readJson(p, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}
export function writeJson(p, obj) {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n");
}

/** 正規化済み観測。手元で normalize した latest.json を優先し、無ければ R2 から取った写し (live/latest.json)。 */
export function readLatestObservations(fallback = null) {
  return readJson(PATHS.latest) ?? readJson(PATHS.latestPulled, fallback);
}

/** 現在の ISO 週 "YYYY-Www"。 */
export function currentIsoWeek(now = new Date()) {
  return isoWeekOf(jstDateOf(now)); // 正本は packages/ops/src/metrics/periods.mjs (JST の暦日で数える。SCRIPT-ISO-WEEK-UNIFY-01)
}

/** CLI arg 取得 (簡易)。 */
export function getArg(argv, flag, fallback = null) {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
}
export function hasFlag(argv, flag) {
  return argv.includes(flag);
}
