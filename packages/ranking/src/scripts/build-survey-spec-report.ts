/**
 * build-survey-spec-report.ts — 調査ごとの仕様と欠けの一覧を出す (SURVEY-SPEC-EXPAND-01 段 1)
 *
 * 入力は git の台帳だけで、R2 も外部 API も読まない。台帳は足さず、結果は標準出力か --out のファイルに出す。
 * 判定は lib/survey-spec.ts (純粋関数)。調査との結び方は resolveSurveyLinkage に一本化する。
 *
 * Usage:
 *   npx tsx packages/ranking/src/scripts/build-survey-spec-report.ts            # Markdown を標準出力へ
 *     [--json]            # JSON (調査ごとの全項目) を出す
 *     [--out <path>]      # ファイルへ書く
 */
import fs from "node:fs";
import path from "node:path";

import { listAllMetrics, type MetricRegistry } from "@stats47/data-configs";
import { SURVEY_HUB_ALIASES } from "@stats47/data-configs/content/href";

import { datasetPath } from "../../../../config/datasets.mjs";
import { resolveSurveyLinkage } from "../builders/build-ranking-item-from-metric";
import { buildSurveySpecs, renderMarkdown, sortByDemand, summarizeGaps } from "./lib/survey-spec";

const ROOT = path.resolve(__dirname, "../../../..");
const read = (id: string) => JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath(id)), "utf8"));

function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf("--out");
  const out = outIdx >= 0 ? args[outIdx + 1] : null;

  const all = listAllMetrics();
  const registry: MetricRegistry = Object.fromEntries(all.map((m) => [m.key, m]));
  // 調査ページと同じく、都道府県の値を持つ指標だけを数える (audit-survey-linkage.ts と同じ母集団)
  const metrics = all
    .filter((m) => m.entities?.includes("prefecture"))
    .map((m) => ({
      key: m.key,
      surveyIds: resolveSurveyLinkage(m, registry).surveyIds,
      isActive: m.isActive !== false,
      unit: m.unit,
      yearFormat: m.yearFormat,
      entities: m.entities,
      years: m.years,
    }));

  const specs = buildSurveySpecs({
    metrics,
    master: read("surveys.master"),
    editorial: read("surveys.editorial").entries,
    calendar: read("surveys.release-calendar").entries,
    taxonomy: read("surveys.taxonomy").surveys,
    portfolio: read("surveys.portfolio").surveys,
    hubAliases: SURVEY_HUB_ALIASES,
  });

  const generatedAt = new Date().toISOString().slice(0, 10);
  const text = args.includes("--json")
    ? `${JSON.stringify({ generatedAt, summary: summarizeGaps(specs), surveys: sortByDemand(specs) }, null, 2)}\n`
    : renderMarkdown(specs, generatedAt);

  if (out) {
    fs.writeFileSync(out, text);
    console.error(`✓ ${out} (${specs.length} 調査)`);
  } else {
    process.stdout.write(text);
  }
}

main();
