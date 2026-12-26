#!/usr/bin/env node
/**
 * multiyear-position — 指標の直近 N 年の県別の順位をまとめ、「今年の 1 位は続けて見ても多い県か」に答える材料を JSON で出す。
 *
 * ブログ記事は最新の 1 年の順位を書くことが多く、家計調査のような標本調査では年ごとの入れ替わりが大きい。
 * 本文に複数年の位置を書くときは、この出力の値だけを使う。
 *
 * Usage:
 *   node packages/ops/src/blog/multiyear-position.mjs <rankingKey> [options]
 *     --years N          直近の年数 (既定 5。足りなければある年数だけを使い years に出る)
 *     --latest YYYY      最新とする年 (既定は値のある最後の年)
 *     --mode mean|sum|compound   期間のまとめ方。mean=平均 (既定) / sum=合計 (被害額など) / compound=前年比(%)の掛け合わせ
 *     --per <rankingKey> 分母の指標で割る (期間のまとめは 分子の合計 / 分母の合計)
 *     --scale N          --per の結果に掛ける数 (出生千対なら 1000)
 *     --focus 県名,県名  指定した県の年ごとの順位も出す
 *     --file <path>      R2 の代わりに values.json の写しを読む (--per の写しは --per-file)
 *
 * 順位は値の大きい順の同順位あり。「上位 5」は大きい順で 5 位以内、「下位 5」は小さい順で 5 位以内。
 * pattern は最新年の 1 位の県が上位 5 だった年数で決める:
 *   steady = N 年のうち 8 割以上 / this-year-only = 最新年だけ / rotating = その間
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { isPrefectureAreaCode, PREFECTURE_COUNT } from "../../../area/mirror/prefectures.cjs";
import { rankingR2Key } from "../../../r2-storage/mirror/r2-keys.mjs";
import { R2_PUBLIC_BASE_URL } from "../../../types/mirror/site-config.cjs";

const TOP = 5;
const MODES = new Set(["mean", "sum", "compound"]);

const isPrefecture = (row) => isPrefectureAreaCode(row.areaCode);
const yearOf = (row) => String(row.yearCode).slice(0, 4);
const round = (value, digits) => Math.round((value + Number.EPSILON) * 10 ** digits) / 10 ** digits;

/** 値の大きい順の同順位あり順位 (asc=true なら小さい順) */
function ranksOf(valueByArea, asc = false) {
  const sorted = [...valueByArea.values()].sort((a, b) => (asc ? a - b : b - a));
  return new Map([...valueByArea].map(([area, value]) => [area, sorted.indexOf(value) + 1]));
}

function byYear(rows) {
  const out = new Map();
  for (const row of rows.filter(isPrefecture)) {
    if (typeof row.value !== "number" || !Number.isFinite(row.value)) continue;
    const year = yearOf(row);
    if (!out.has(year)) out.set(year, new Map());
    out.get(year).set(row.areaName, row.value);
  }
  return out;
}

function decimalsIn(values) {
  return values.reduce((max, v) => Math.max(max, (String(v).split(".")[1] ?? "").length), 0);
}

/**
 * @param {object[]} rows values.json の rows
 * @param {{years?: number, latest?: string, mode?: "mean"|"sum"|"compound", perRows?: object[], scale?: number, focus?: string[]}} options
 */
export function analyzeMultiYear(rows, options = {}) {
  const { years = 5, latest, mode = "mean", perRows, scale = 1, focus = [] } = options;
  if (!MODES.has(mode)) throw new Error(`--mode は ${[...MODES].join(" / ")} のどれか: ${mode}`);
  if (perRows && mode !== "mean") throw new Error("--per と --mode は同時に指定できない");

  const numerator = byYear(rows);
  const denominator = perRows ? byYear(perRows) : null;
  // 分母がある年だけを使う (分母の無い年の比は計算できない)
  const available = [...numerator.keys()].sort().filter((y) => !denominator || denominator.has(y));
  const last = latest ? String(latest) : available.at(-1);
  if (!available.includes(last)) throw new Error(`${last} 年の値が無い`);
  const window = available.filter((y) => y <= last).slice(-years);

  const areas = [...numerator.get(last).keys()];
  for (const year of window) {
    const source = numerator.get(year);
    const missing = areas.filter((a) => !source.has(a) || (denominator && !denominator.get(year).get(a)));
    if (source.size !== PREFECTURE_COUNT || missing.length > 0) {
      throw new Error(`${year} 年の県の値が ${PREFECTURE_COUNT} そろわない (値 ${source.size} / 欠け ${missing.join(",")})`);
    }
  }

  const yearly = new Map(
    window.map((year) => [
      year,
      new Map(
        areas.map((a) => [a, denominator ? (numerator.get(year).get(a) / denominator.get(year).get(a)) * scale : numerator.get(year).get(a)]),
      ),
    ]),
  );
  const descByYear = new Map(window.map((y) => [y, ranksOf(yearly.get(y))]));
  const ascByYear = new Map(window.map((y) => [y, ranksOf(yearly.get(y), true)]));

  const sumOf = (values) => values.reduce((a, b) => a + b, 0);
  const aggregate = new Map(
    areas.map((area) => {
      const series = window.map((y) => yearly.get(y).get(area));
      if (denominator) {
        const num = sumOf(window.map((y) => numerator.get(y).get(area)));
        const den = sumOf(window.map((y) => denominator.get(y).get(area)));
        return [area, (num / den) * scale];
      }
      if (mode === "sum") return [area, sumOf(series)];
      if (mode === "compound") return [area, (series.reduce((p, v) => p * (1 + v / 100), 1) - 1) * 100];
      return [area, sumOf(series) / series.length];
    }),
  );
  const aggregateRank = ranksOf(aggregate);
  const aggregateAscRank = ranksOf(aggregate, true);

  const sourceDecimals = decimalsIn(window.flatMap((y) => [...numerator.get(y).values()]));
  const valueDigits = denominator ? 2 : sourceDecimals;
  const aggregateDigits = denominator || mode === "compound" ? 2 : sourceDecimals;

  const profile = (area) => {
    const ranks = Object.fromEntries(window.map((y) => [y, descByYear.get(y).get(area)]));
    const meanRank = sumOf(Object.values(ranks)) / window.length;
    return {
      area,
      value: round(yearly.get(last).get(area), valueDigits),
      rank: descByYear.get(last).get(area),
      ascRank: ascByYear.get(last).get(area),
      top5Years: window.filter((y) => descByYear.get(y).get(area) <= TOP).length,
      bottom5Years: window.filter((y) => ascByYear.get(y).get(area) <= TOP).length,
      meanRank: round(meanRank, 1),
      aggregate: round(aggregate.get(area), aggregateDigits),
      aggregateRank: aggregateRank.get(area),
      aggregateAscRank: aggregateAscRank.get(area),
      ranks,
      values: Object.fromEntries(window.map((y) => [y, round(yearly.get(y).get(area), valueDigits)])),
    };
  };
  const profiles = areas.map(profile);
  const pick = (filter, key) => profiles.filter(filter).sort((a, b) => a[key] - b[key] || a.meanRank - b.meanRank);
  const brief = (p) => ({ area: p.area, rank: p.rank, meanRank: p.meanRank, aggregate: p.aggregate, aggregateRank: p.aggregateRank });
  const names = (year, ascending) => areas.filter((a) => (ascending ? ascByYear : descByYear).get(year).get(a) === 1);

  const latestTop = pick((p) => p.rank <= TOP, "rank");
  const leaderTopYears = Math.max(...latestTop.filter((p) => p.rank === 1).map((p) => p.top5Years));
  const pattern = leaderTopYears >= Math.ceil(window.length * 0.8) ? "steady" : leaderTopYears === 1 ? "this-year-only" : "rotating";

  const shifts = profiles.map((p) => ({ area: p.area, rank: p.rank, meanRank: p.meanRank, shift: round(p.meanRank - p.rank, 1) }));

  return {
    years: window,
    latestYear: last,
    yearCount: window.length,
    mode: denominator ? "per" : mode,
    pattern,
    latest: { top: latestTop, bottom: pick((p) => p.ascRank <= TOP, "ascRank") },
    period: {
      top: pick((p) => p.aggregateRank <= TOP, "aggregateRank").map(brief),
      bottom: pick((p) => p.aggregateAscRank <= TOP, "aggregateAscRank").map(brief),
    },
    regulars: {
      top: profiles.filter((p) => p.top5Years >= 3).sort((a, b) => b.top5Years - a.top5Years || a.meanRank - b.meanRank).map((p) => ({ area: p.area, years: p.top5Years })),
      bottom: profiles.filter((p) => p.bottom5Years >= 3).sort((a, b) => b.bottom5Years - a.bottom5Years || b.meanRank - a.meanRank).map((p) => ({ area: p.area, years: p.bottom5Years })),
    },
    distinct: {
      top5: profiles.filter((p) => p.top5Years > 0).length,
      bottom5: profiles.filter((p) => p.bottom5Years > 0).length,
    },
    firstByYear: Object.fromEntries(window.map((y) => [y, names(y, false)])),
    lastByYear: Object.fromEntries(window.map((y) => [y, names(y, true)])),
    shifts: {
      up: shifts.filter((s) => s.shift > 0).sort((a, b) => b.shift - a.shift).slice(0, 3),
      down: shifts.filter((s) => s.shift < 0).sort((a, b) => a.shift - b.shift).slice(0, 3),
    },
    focus: focus.map((area) => {
      const found = profiles.find((p) => p.area === area);
      if (!found) throw new Error(`--focus の県が無い: ${area}`);
      return found;
    }),
  };
}

async function loadValues(key, file) {
  if (file) return JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
  const base = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_BASE_URL;
  const url = `${base}/${rankingR2Key(key, "values")}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

const USAGE =
  "usage: node packages/ops/src/blog/multiyear-position.mjs <rankingKey> [--years N] [--latest YYYY] [--mode mean|sum|compound] [--per <rankingKey>] [--scale N] [--focus 県名,..] [--file path] [--per-file path]";

/** 引数を分析の指定に直す。知らない引数・値の無い引数は node:util の parseArgs が例外にする */
export function readOptions(argv) {
  const text = { type: "string" };
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: { years: text, latest: text, mode: text, per: text, scale: text, focus: text, file: text, "per-file": text },
  });
  if (positionals.length !== 1) throw new Error("rankingKey を 1 つ指定する");
  const { "per-file": perFile, ...rest } = values;
  const out = { key: positionals[0], ...rest };
  if (perFile !== undefined) out.perFile = perFile;
  if (out.years !== undefined) out.years = Number(out.years);
  if (out.scale !== undefined) out.scale = Number(out.scale);
  if (out.focus !== undefined) out.focus = out.focus.split(",").filter(Boolean);
  return out;
}

async function main(argv) {
  if (argv.includes("--help") || argv.length === 0) {
    console.log(USAGE);
    return;
  }
  const args = readOptions(argv);
  const values = await loadValues(args.key, args.file);
  const per = args.per ? await loadValues(args.per, args.perFile) : null;
  const result = analyzeMultiYear(values.rows, { ...args, perRows: per?.rows });
  const unit = values.rows.find(isPrefecture)?.unit ?? "";
  console.log(JSON.stringify({ rankingKey: args.key, unit, per: args.per ?? null, scale: args.scale ?? 1, ...result }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`[multiyear-position] ${error.message}\n${USAGE}`);
    process.exit(1);
  });
}
