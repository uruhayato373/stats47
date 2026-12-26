#!/usr/bin/env tsx
/**
 * 独自分析の企画を、結果 → 仕様 → 分析の台帳 → 図の台帳 → 図 → 下書き まで 1 本で作り直す。
 *
 *   npx tsx .claude/scripts/analysis/growth/build.ts c06-elderly-drivers [...]   # 名前はこのディレクトリのモジュール名
 *
 * e-Stat を読むモジュールは `npx tsx --env-file=<鍵のある env> ...` で実行する (控えは .local/analysis/growth/cache)。
 * 公開も R2 への書き込みもしない。下書きは published: false。既にある article.md (手で書いた本文) は上書きしない。
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { datasetPath } from "../../../../config/datasets.mjs";

import { ROOT } from "./lib";
import type { Analysis } from "./types";

const read = (p: string) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const write = (p: string, v: unknown) => writeFileSync(join(ROOT, p), `${JSON.stringify(v, null, 2)}\n`);
const upsert = <T extends { id: string }>(list: T[], item: T) => {
  const i = list.findIndex((e) => e.id === item.id);
  if (i < 0) list.push(item);
  else list[i] = item;
};
const LAYERS = ["question", "data", "population", "decomposition", "robustness", "measurement", "baseline", "counterexample", "limits", "figures"] as const;

async function build(name: string) {
  const a: Analysis = (await import(`./${name}.ts`)).default;
  if (a.parked) { console.log(`- ${name} は要確認のため作らない: ${a.parked}`); return; }
  const result = await a.run();
  const id = `analysis:${a.issue.slice("issue:".length)}-${a.key}`;
  const outDir = join(ROOT, ".local/analysis/growth", a.key);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "result.json"), `${JSON.stringify(result, null, 2)}\n`);

  const script = `.claude/scripts/analysis/growth/${name}.ts`;
  const spec = `.claude/scripts/analysis/growth/specs/${a.key}.json`;
  write(spec, { question: `${a.issue.slice(6)} ${a.question}`, metrics: a.metrics.map(({ alias, key, years }) => ({ alias, key, years })) });

  const viewpoints = LAYERS.map((layer) => {
    const v = a.views(result)[layer];
    return Array.isArray(v) ? { layer, result: v[0], evidence: v[1], status: "done" } : { layer, status: "na", reason: v.na };
  });
  const ledger = read(datasetPath("content.analyses"));
  upsert(ledger.analyses, {
    id, issue: a.issue, status: "draft", stage: "figures", question: a.question, spec, script,
    finding: a.finding(result), caveats: a.caveats(result), observedAt: "2026-12-26",
    article: { slug: a.slug, titleHint: a.titleHint, chars: "1600-3200", links: a.links.map(([href, label]) => ({ href, label })), sourceLinks: a.sourceLinks.map(([href, label]) => ({ href, label })) },
    questionTerms: a.questionTerms, viewpoints, claims: a.claims(result).map(([text, value]) => ({ text, value })),
  });
  write(datasetPath("content.analyses"), ledger);

  const figures = read(datasetPath("content.figures"));
  for (const f of a.figures(result)) {
    const figureId = `figure:${a.issue.slice(6)}-${f.name}`;
    const { template, title, reads, scope, metrics, supports, ...chart } = f;
    upsert(figures.figures, {
      id: figureId, analysis: id, template, title, reads, scope,
      metrics: metrics ?? a.metrics.flatMap((m) => (m.years ?? []).map((year) => ({ key: m.key, year }))),
      ...(supports ? { supports } : {}),
      // 指標を使わず e-Stat の表から直接描く図は、表の番号で出どころを持つ
      ...(a.metrics.length === 0 ? { estatTables: a.sources?.match(/\b\d{10}\b/g) ?? [] } : {}),
      destinations: [{ channel: "site", slug: a.slug, status: "draft" }],
      chart,
    });
  }
  write(datasetPath("content.figures"), figures);

  const types = read(datasetPath("content.types"));
  upsert(types.assignments, { id: `blog:${a.slug}`, type: "type:paper", reason: a.typeReason });
  write(datasetPath("content.types"), types);

  const drawn = spawnSync(process.execPath, ["--import", "tsx", ".claude/scripts/analysis/analysis-draft.ts", "--analysis", id, "--result", join(outDir, "result.json"), "--figures-only"], { cwd: ROOT, encoding: "utf8" });
  if (drawn.status !== 0) throw new Error(`${name}: 図を描けない\n${drawn.stdout}\n${drawn.stderr}`);
  const dir = join(ROOT, "contents/blog", a.slug);
  if (a.sources) for (const f of a.figures(result)) {
    const p = `contents/blog/${a.slug}/data/${f.name}.source.json`;
    write(p, { ...read(p), source: a.sources });
  }
  // 本文は記事ごとに書いた文が正。型から組み立てた下書きは、記事がまだ無いときだけ置く (値と図は毎回作り直す)
  const articlePath = join(dir, "article.md");
  if (!existsSync(articlePath)) writeFileSync(articlePath, a.article(result));
  console.log(`✓ ${name} → ${id} / ${a.slug}`);
}

async function main() {
  for (const name of process.argv.slice(2)) await build(name);
}
main().catch((e) => { console.error(e); process.exit(1); });
