/**
 * figure-definition-lint — 図の見出しの年の書き方と出典を、指標の定義 (metrics.definitions) と照らす。
 *
 * なぜ要るか (成長キュー A2、2026-12-26): 年を取り直した記事の審査で、図も本文も同じように間違えている例が続いた。
 * 暦年の指標の図が「2023年度」(水害被害額) や、2024年だけ医療施設調査から取る指標の図が「社会・人口統計体系」(歯科診療所)。
 * figure-year-lint の lintBodyYearSuffix は図を正として本文だけを見るので、図が間違っていると通る。ここでは図を定義に照らす。
 *
 * 1 枚に指標が 1 つの図 (rankingKey が 1 つに決まる図) だけを見る。2 指標を並べる図は年の書き方が混ざってよい。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../../../config/datasets.mjs";

const METRICS_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../../..",
  datasetDir("metrics.definitions"),
);
const SSDS_NAME = "社会・人口統計体系";
/** 社会・人口統計体系の統計表 ID (都道府県 00000101xx / 市区町村 00000202xx など) */
const SSDS_TABLE = /^00000[12]\d{4}$/;

/**
 * 定義の TS から、年の区切りと、年を限って別の表から取る出どころを読む。定義が無ければ null。
 * @returns {{yearFormat: string|null, supplements: {years: number[], statsDataId: string|null, name: string|null}[]}|null}
 */
export function readMetricDefinition(rankingKey, dir = METRICS_DIR) {
  if (!/^[a-z0-9-]+$/.test(rankingKey ?? "")) return null;
  const file = path.join(dir, `${rankingKey}.ts`);
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, "utf8");
  const block = text.match(/^ {2}"?supplementalSources"?: \[\n([\s\S]*?)^ {2}\]/m)?.[1] ?? "";
  const supplements = block
    .split(/^ {4}\},?$/m)
    .map((entry) => ({
      years: (entry.match(/"?years"?: \[([\d,\s]+)\]/)?.[1].match(/\d{4}/g) ?? []).map(Number),
      statsDataId: entry.match(/"?statsDataId"?: "(\d+)"/)?.[1] ?? null,
      name: entry.match(/"?displayName"?: "([^"]+)"/)?.[1] ?? null,
    }))
    .filter((entry) => entry.years.length > 0);
  return { yearFormat: text.match(/^ {2}"?yearFormat"?: "([a-z]+)"/m)?.[1] ?? null, supplements };
}

/**
 * @param {{base:string, json:any, source:any}[]} charts 本文が参照する図
 * @param {(key: string) => ReturnType<typeof readMetricDefinition>} definitionOf
 * @returns {{blockers: string[], hits: {base: string, kind: "year" | "source", found: string, expected: string}[]}}
 */
export function lintFigureDefinition(charts, definitionOf = readMetricDefinition) {
  /** @type {{base: string, kind: "year" | "source", found: string, expected: string}[]} */
  const hits = [];
  for (const { base, json, source } of charts) {
    const keys = new Set([json?.rankingKey, source?.rankingKey].filter((key) => typeof key === "string"));
    if (keys.size !== 1) continue;
    const definition = definitionOf([...keys][0]);
    if (!definition) continue;

    const expected = { fiscal: "年度", calendar: "年" }[definition.yearFormat];
    const labels = [json?.title, json?.subtitle].filter((x) => typeof x === "string").join(" ");
    // 計算した図は、分母など別の指標の年も見出しに書く。この指標の年だけを見る。
    const ownYear = source?.kind === "calculated" ? String(json?.year ?? source.year ?? "") : null;
    const wrong = [...labels.matchAll(/(?<![\d,.])((?:19|20)\d{2})\s*年(度)?/g)].find(
      (m) => expected && (!ownYear || ownYear.includes(m[1])) && (m[2] ? "年度" : "年") !== expected
    );
    if (wrong) hits.push({ base, kind: "year", found: `${wrong[1]}年${wrong[2] ?? ""}`, expected: `${wrong[1]}${expected}` });

    const year = Number(String(json?.year ?? source?.year ?? "").match(/^\d{4}/)?.[0]);
    const supplement = definition.supplements.find((entry) => entry.years.includes(year));
    if (supplement?.name && !SSDS_TABLE.test(supplement.statsDataId ?? "") && !supplement.name.includes(SSDS_NAME) && String(json?.source ?? "").includes(SSDS_NAME)) {
      hits.push({ base, kind: "source", found: json.source, expected: supplement.name });
    }
  }
  return {
    hits,
    blockers: hits.map((h) =>
      h.kind === "year"
        ? `FIGURE_YEAR_FORMAT: 図 ${h.base} の見出しは「${h.found}」ですが、指標の定義では「${h.expected}」です。図と本文を定義にそろえてください`
        : `FIGURE_SOURCE_YEAR: 図 ${h.base} の出典は「${h.found}」ですが、この年の値は「${h.expected}」から取っています。図と本文の出典を直してください`
    ),
  };
}
