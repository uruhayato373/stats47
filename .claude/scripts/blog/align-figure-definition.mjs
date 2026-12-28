#!/usr/bin/env node
/**
 * align-figure-definition.mjs — 図の年の書き方 (年 / 年度) と出典を指標の定義にそろえ、その図を語る本文も同じ書き方にする。
 *
 * 公開中の図と定義の食い違いは `apps/admin/scripts/audit-chart-axes.ts` が数える (data/blog/chart-axes-queue.json の definition)。
 * 値は変えない。値の年を取り直すのは refresh-article-data-years.mjs。
 *
 *   node .claude/scripts/blog/align-figure-definition.mjs --slug <slug>          # 公開版を取り出し、変わる行を見る
 *   node .claude/scripts/blog/align-figure-definition.mjs --slug <slug> --apply  # 書き込む (published: false)
 *
 * 本文は、図の指標の年の区切りが記事の中で 1 種類なら全体を、混ざるなら食い違う図のある節だけを直す。
 * 直すのは図の年だけで、月日・末・調査や版の名前が続く年は触らない。--apply の後に generate-article-charts.ts で描き直す。
 * exit: 0 = 完了 / 1 = 引数不正・記事なし
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { lintFigureDefinition, readMetricDefinition } from "../../../packages/ops/src/blog/lint/figure-definition-lint.mjs";
import { alignBodyYear, alignWithDefinition } from "../../../packages/ops/src/blog/lib/refresh-chart-year.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const args = process.argv.slice(2);
const slug = args[args.indexOf("--slug") + 1];
if (!args.includes("--slug") || !/^[a-z0-9-]+$/.test(slug ?? "")) {
  console.error("usage: --slug <slug> [--apply]");
  process.exit(1);
}
const dir = path.join(ROOT, "contents/blog", slug);
const article = path.join(dir, "article.md");
if (!fs.existsSync(article)) {
  execFileSync("node", [path.join(ROOT, ".claude/scripts/blog/refresh-article-data-years.mjs"), "--slug", slug, "--pull"], { cwd: ROOT, stdio: "ignore" });
}
if (!fs.existsSync(article)) {
  console.error(`記事が無い: ${slug}`);
  process.exit(1);
}

const read = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
const before = fs.readFileSync(article, "utf8");
const bases = [...new Set([...before.matchAll(/\]\(data\/([^)]+?)\.svg\)/g)].map((m) => m[1]))];
const charts = bases.map((base) => ({ base, json: read(path.join(dir, "data", `${base}.json`)), source: read(path.join(dir, "data", `${base}.source.json`)) }));
const { hits } = lintFigureDefinition(charts);
const definitionOf = ({ json, source }) => readMetricDefinition(json?.rankingKey ?? source?.rankingKey);
const formats = new Set(charts.map((c) => definitionOf(c)?.yearFormat).filter(Boolean));

let after = before;
for (const base of new Set(hits.map((h) => h.base))) {
  const chart = charts.find((c) => c.base === base);
  const definition = definitionOf(chart);
  const figureYear = String(chart.json.year ?? chart.source?.year ?? "").slice(0, 4);
  const wrongYears = hits.filter((h) => h.base === base && h.kind === "year").map((h) => h.found.slice(0, 4));
  const aligned = [...wrongYears, figureYear].reduce((json, year) => alignWithDefinition(json, definition, year), chart.json);
  if (args.includes("--apply")) fs.writeFileSync(path.join(dir, "data", `${base}.json`), `${JSON.stringify(aligned, null, 2)}\n`);
  for (const year of wrongYears) after = alignBodyYear(after, { year, yearFormat: definition.yearFormat, base: formats.size === 1 ? null : base });
}
const lines = after.split("\n");
const changed = before.split("\n").flatMap((line, i) => (line === lines[i] ? [] : [{ line: i + 1, after: lines[i] }]));
if (args.includes("--apply") && hits.length > 0) {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
  fs.writeFileSync(article, after.replace(/^published: true$/m, "published: false").replace(/^updatedAt: .*$/m, `updatedAt: ${today}`));
}
console.log(JSON.stringify({ slug, hits, mixed: formats.size > 1, changed }, null, 2));
