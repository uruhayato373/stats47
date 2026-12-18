/**
 * 掲載面 (ページ種別の内訳) ごとの広告収益を、記録済みの履歴から直近 N 週の合算で表示する。GA4 は呼ばない。
 * 管理画面 /strategy/revenue の「掲載面別」と同じ関数 (summarizePageSurfaceWindow) を使うので、数字は一致する。
 *
 * Usage: npm run adsense:surfaces -- [--weeks 4] [--json]
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { datasetDir } from "../../../config/datasets.mjs";
import { PROJECT_ROOT } from "../../../packages/ops/src/metrics/lib/auth.mjs";
import { attachSearchToPageSurfaces, PAGE_SURFACES_HISTORY_FILE, summarizePageSurfaceWindow } from "../../../packages/ops/src/metrics/lib/adsense-page-types.mjs";

const args = process.argv.slice(2);
const weekCount = Number(args[args.indexOf("--weeks") + 1]) > 0 && args.includes("--weeks") ? Number(args[args.indexOf("--weeks") + 1]) : 4;
const path = join(PROJECT_ROOT, datasetDir("adsense.snapshots"), "..", PAGE_SURFACES_HISTORY_FILE);
if (!existsSync(path)) {
  console.error(`[adsense:surfaces] 履歴が無い (${path})。未取得で、0 円ではない`);
  process.exit(1);
}
const [head, ...lines] = readFileSync(path, "utf8").trim().split("\n");
const cols = head.split(",");
const history = lines.filter(Boolean).map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
const base = summarizePageSurfaceWindow(history, weekCount);
if (!base) {
  console.error("[adsense:surfaces] 履歴に行が無い (未取得)");
  process.exit(1);
}
const parseCsv = (text) => {
  const [h, ...ls] = text.trim().split("\n");
  const c = h.split(",");
  return ls.filter(Boolean).map((l) => Object.fromEntries(l.split(",").map((v, i) => [c[i], v])));
};
const pagesByWeek = {};
for (const w of base.weeks) {
  const p = join(PROJECT_ROOT, datasetDir("gsc.snapshots"), w, "pages-finalized7d.csv");
  if (existsSync(p)) pagesByWeek[w] = parseCsv(readFileSync(p, "utf8"));
}
const sum = attachSearchToPageSurfaces(base, pagesByWeek);
if (args.includes("--json")) {
  console.log(JSON.stringify(sum, null, 1));
} else {
  console.log(`掲載面別の広告収益 (GA4 の AdSense 連携・全世界・${sum.weeks[0]}〜${sum.weeks.at(-1)} の ${sum.weeks.length} 週の合算)`);
  console.log(`合計 ${sum.total.revenue_yen} 円 / ${sum.total.page_views} PV`);
  const hasSearch = sum.search.missingWeeks.length === 0;
  console.log(hasSearch
    ? `検索 (GSC のページ別・確定 7 日・同じ週): クリック ${sum.search.clicks} / 表示 ${sum.search.impressions}。収益とは母集団が違うので割らない`
    : `検索: ${sum.search.missingWeeks.join(", ")} のページ別の写しが無いので出さない (未取得)`);
  for (const r of sum.rows) console.log(`${String(r.revenue_yen).padStart(9)} 円 ${String(r.revenue_share).padStart(5)}%  PV ${String(r.page_views).padStart(6)}  1,000PV ${String(r.revenue_per_1000_pv).padStart(6)}${hasSearch ? `  検索 ${String(r.search_clicks).padStart(5)} / ${String(r.search_impressions).padStart(7)}` : ""}  ${r.label} (${r.page_type_label})`);
}
