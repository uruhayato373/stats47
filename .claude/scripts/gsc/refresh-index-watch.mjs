// node .claude/scripts/gsc/refresh-index-watch.mjs [--public]
// 保存済みCSVだけで履歴を更新。--public は自サイトの公開URLだけをGETする。
import fs from "node:fs";
import path from "node:path";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { assertDatasetShape } from "../../../packages/ops/src/datasets/dataset-shape.mjs";
import { fetchSitemapKeys, GOOGLEBOT_UA } from "../../../packages/ops/src/gsc/lib/coverage-sitemap.mjs";
import { probeCoverageUrls } from "../../../packages/ops/src/gsc/lib/coverage-probe.mjs";
import { inspectionRows, publicCheck, publicTargets, recordInspection, startWatch } from "../../../packages/ops/src/gsc/lib/index-watch.mjs";
import { SITE_ORIGIN } from "../../../packages/types/mirror/site-config.cjs";
import { todayInTokyo } from "../../../packages/ops/src/gsc/lib/url-inspection-core.cjs";

const out = datasetPath("gsc.index-watch");
const dir = datasetDir("gsc.url-inspection");
const read = day => inspectionRows(fs.readFileSync(path.join(dir, day + ".csv"), "utf8"));
const init = process.argv.indexOf("--init");
const baseline = init >= 0 && process.argv[init + 1];
if (baseline && (fs.existsSync(out) || !/^\d{4}-\d{2}-\d{2}$/.test(baseline))) throw new Error("追跡開始日が不正または既に設定済み");
const watch = baseline ? startWatch(baseline, read(baseline)) : JSON.parse(fs.readFileSync(out, "utf8"));
// 監査証跡の保存期限が過ぎても、修正後の再クロールを確認できるまで追跡する。
const follow = process.argv.indexOf("--follow-up");
if (follow >= 0) {
  const day = process.argv[follow + 1];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("監査日を指定してください");
  const file = path.join(datasetDir("gsc.remediation-evidence"), day + "-remediation.json");
  const audit = JSON.parse(fs.readFileSync(file, "utf8"));
  const deploy = audit.release.deploy;
  if (deploy.conclusion !== "success" || !Date.parse(deploy.updatedAt)) throw new Error("デプロイ未確認");
  watch.repairs ??= [];
  for (const { url } of audit.soft404.pages) {
    if (!url.startsWith(SITE_ORIGIN + "/")) throw new Error("自サイト外");
    const path = url.slice(SITE_ORIGIN.length);
    if (!watch.repairs.some(r => r.path === path)) watch.repairs.push({ path, deployed: deploy.updatedAt });
  }
}
const dates = fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}-\d{2}\.csv$/.test(f)).sort().map(f => f.slice(0, 10));
for (const [i, day] of dates.entries()) {
  if (day < (watch.history.at(-1)?.day ?? watch.baseline)) continue;
  const prev = dates[i - 1];
  recordInspection(watch, day, read(day), prev && { day: prev, rows: read(prev) });
}
console.log("追跡", watch.targets.length, watch.history.at(-1));
if (process.argv.includes("--public")) {
  const sitemap = await fetchSitemapKeys();
  if (!sitemap?.size) throw new Error("サイトマップの全件取得に失敗。前回値を維持");
  const source = JSON.parse(fs.readFileSync(datasetPath("gsc.coverage-queue"), "utf8"));
  const urls = publicTargets(watch, source.queue, sitemap);
  const options = { concurrency: 3, userAgent: GOOGLEBOT_UA };
  const { results } = await probeCoverageUrls([...urls.keys()], options);
  const retry = [...results].filter(([, r]) => !r.status || r.status >= 500).map(([url]) => url);
  if (retry.length) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    for (const [url, result] of (await probeCoverageUrls(retry, options)).results) results.set(url, result);
  }
  const checks = [...urls].map(([url, source]) => ({
    path: url.slice(SITE_ORIGIN.length), source, ...publicCheck(results.get(url), url, sitemap),
  }));
  if (!checks.some(c => c.status)) throw new Error("本番の全件取得不能。前回値を維持");
  watch.live = { day: todayInTokyo(), sitemapSize: sitemap.size, queueDate: source.source_observed_at, checks };
  console.log("本番検査", checks.length, "要確認", checks.filter(c => c.issues.length).length);
}
assertDatasetShape("gsc.index-watch", watch);
fs.writeFileSync(out + ".tmp", JSON.stringify(watch, null, 2) + "\n");
fs.renameSync(out + ".tmp", out);
