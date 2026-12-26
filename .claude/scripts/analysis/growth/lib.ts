/**
 * 独自分析の企画 (2026-12-26) が共通で使う読み込みと集計。値は公開の R2 と e-Stat から読み、丸め以外の補完はしない。
 * 1 企画 = 1 モジュール (同じディレクトリ)。build.ts が結果・仕様・台帳・図・下書きを作る。
 */
import { isNationalAreaCode, isPrefectureAreaCode, to2DigitPrefCode } from "../../../../packages/area/src/utils/area-code";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildMunicipalityEntityPolicy, listPublishableMunicipalities } from "@stats47/area";
import { R2_PUBLIC_ORIGIN, statsR2Key } from "@stats47/r2-storage/keys";

import { correlation } from "../../../../packages/ops/src/analysis/analysis-frame-core.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
export const CACHE = join(ROOT, ".local/analysis/growth/cache");

export type Level = "prefecture" | "city";
export interface Obs { code: string; name: string; byYear: Record<string, number> }

const municipalities = () => listPublishableMunicipalities(buildMunicipalityEntityPolicy());

/** 指標を地域ごとの年→値で読む。県は全国 (00000) を除き、市区町村は政令市と区が重ならない集合だけ */
export async function load(key: string, level: Level = "prefecture"): Promise<Map<string, Obs>> {
  const file = join(CACHE, `${key}.${level}.json`);
  let rows: Array<{ areaCode: string; areaName: string; yearCode: string; value: number | null }>;
  if (existsSync(file)) rows = JSON.parse(readFileSync(file, "utf8"));
  else {
    const base = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_ORIGIN;
    const res = await fetch(`${base}/${statsR2Key(key, level === "city" ? "city" : "prefecture")}`);
    if (!res.ok) throw new Error(`${key}/${level}: HTTP ${res.status}`);
    rows = (await res.json()).rows;
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(file, JSON.stringify(rows));
  }
  const keep = level === "city" ? new Set(municipalities().map((m) => m.code)) : null;
  const out = new Map<string, Obs>();
  for (const r of rows) {
    if (typeof r.value !== "number") continue;
    if (level === "prefecture" && isNationalAreaCode(r.areaCode)) continue;
    if (keep && !keep.has(r.areaCode)) continue;
    const o = out.get(r.areaCode) ?? { code: r.areaCode, name: r.areaName, byYear: {} };
    o.byYear[String(r.yearCode).slice(0, 4)] = r.value;
    out.set(r.areaCode, o);
  }
  return out;
}

export const at = (m: Map<string, Obs>, code: string, year: number): number | null => m.get(code)?.byYear[String(year)] ?? null;

/** 市区町村の名前に県名を足す (同じ名前の町があるため) */
let prefNames: Map<string, string> | null = null;
export async function areaLabel(code: string, name: string): Promise<string> {
  if (isPrefectureAreaCode(code)) return name;
  prefNames ??= new Map([...(await load("total-population"))].map(([c, o]) => [to2DigitPrefCode(c), o.name]));
  return `${prefNames.get(to2DigitPrefCode(code)) ?? ""}${name}`;
}

export const round = (v: number, d = 1) => Number(v.toFixed(d));
export const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
export const mean = (a: number[]) => sum(a) / a.length;
export function quantile(a: number[], q: number) {
  const s = [...a].sort((x, y) => x - y);
  const p = (s.length - 1) * q, i = Math.floor(p);
  return i + 1 < s.length ? s[i] + (s[i + 1] - s[i]) * (p - i) : s[i];
}
export const median = (a: number[]) => quantile(a, 0.5);
export const pearson = (x: number[], y: number[]) => correlation(x, y) as number;

function ranks(a: number[]) {
  const order = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]);
  const r = new Array<number>(a.length);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    for (let k = i; k <= j; k++) r[order[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
export const spearman = (x: number[], y: number[]) => pearson(ranks(x), ranks(y));

/** z の影響を引いた x と y の相関 (一次の偏相関) */
export function partial(x: number[], y: number[], z: number[]) {
  const xy = pearson(x, y), xz = pearson(x, z), yz = pearson(y, z);
  return (xy - xz * yz) / Math.sqrt((1 - xz ** 2) * (1 - yz ** 2));
}

/** 地域を取り直す 2,000 回のブートストラップ (固定の種) による相関の 95% の幅 */
export function bootstrapCorrelation(x: number[], y: number[], draws = 2000) {
  let seed = 20261226;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const rs: number[] = [];
  for (let d = 0; d < draws; d++) {
    const xs: number[] = [], ys: number[] = [];
    for (let i = 0; i < x.length; i++) {
      const j = Math.floor(rand() * x.length);
      xs.push(x[j]); ys.push(y[j]);
    }
    const r = pearson(xs, ys);
    if (r !== null) rs.push(r);
  }
  return { low: round(quantile(rs, 0.025), 2), high: round(quantile(rs, 0.975), 2) };
}

export interface Pair { code: string; name: string; x: number; y: number; size: number }
export interface RelationOptions {
  /** 3 区分の名前 (x の小さい方から) */
  groupLabels: [string, string, string];
  /** 中央値と割合の桁 */
  digits?: number;
  /** y がこの値を超える地域の割合を区分ごとに出す */
  yLine?: number;
  /** 最大規模の地域を除くときの呼び名と除外の条件 */
  exclude: { label: string; test: (p: Pair) => boolean };
}

/** 2 つの値の関係を、相関・外した場合・3 区分・反例で出す。原因は判定しない */
export function relation(pairs: Pair[], o: RelationOptions) {
  const d = o.digits ?? 1;
  const x = pairs.map((p) => p.x), y = pairs.map((p) => p.y), logSize = pairs.map((p) => Math.log(p.size));
  const r = (list: Pair[]) => round(pearson(list.map((p) => p.x), list.map((p) => p.y)), 2);
  const sd = (a: number[]) => Math.sqrt(mean(a.map((v) => (v - mean(a)) ** 2)));
  const mx = mean(x), my = mean(y), sx = sd(x), sy = sd(y);
  const inner = pairs.filter((p) => Math.abs(p.x - mx) <= 3 * sx && Math.abs(p.y - my) <= 3 * sy);
  const rest = pairs.filter((p) => !o.exclude.test(p));
  const byX = [...pairs].sort((a, b) => a.x - b.x || a.code.localeCompare(b.code));
  const third = Math.round(byX.length / 3);
  const parts = [byX.slice(0, third), byX.slice(third, byX.length - third), byX.slice(byX.length - third)];
  const groups = parts.map((g, i) => ({
    label: o.groupLabels[i],
    count: g.length,
    medianX: round(median(g.map((p) => p.x)), d),
    medianY: round(median(g.map((p) => p.y)), d),
    minX: round(g[0].x, d), maxX: round(g[g.length - 1].x, d),
    shareAbove: round((g.filter((p) => p.y > (o.yLine ?? median(y))).length / g.length) * 100, 1),
  }));
  const yMed = median(y);
  // 反例の向きは本文が使う順位の相関の符号で決める (通常の相関と符号が割れると、多数派を反例にしてしまう)
  const pos = spearman(x, y) >= 0 ? 1 : -1;
  // 反例: x が大きい側の 3 分の 1 なのに、全体の傾きと逆側の y を持つ地域
  const counter = (part: Pair[], sign: number) =>
    [...part].filter((p) => (p.y - yMed) * sign < 0).sort((a, b) => (a.y - b.y) * sign);
  const counterHigh = counter(parts[2], pos);
  const counterLow = counter(parts[0], -pos);
  const robustness = [
    { case: "全地域", r: r(pairs), n: pairs.length },
    { case: o.exclude.label, r: r(rest), n: rest.length },
    { case: "平均から標準偏差の3倍を超える地域を除く", r: r(inner), n: inner.length },
    { case: "順位の相関", r: round(spearman(x, y), 2), n: pairs.length },
    { case: "人口の対数の影響を引く", r: round(partial(x, y, logSize), 2), n: pairs.length },
  ];
  return {
    n: pairs.length,
    resamples: 2000,
    excludedWards: 23,
    sigmaLimit: 3,
    intervalLevel: 95,
    correlation: r(pairs),
    interval: bootstrapCorrelation(x, y),
    correlationExcluded: robustness[1].r,
    correlationInner: robustness[2].r,
    rankCorrelation: robustness[3].r,
    partialLogSize: robustness[4].r,
    medianX: round(median(x), d),
    medianY: round(yMed, d),
    groups,
    robustness,
    counterHigh: counterHigh.slice(0, 5).map((p) => ({ code: p.code, name: p.name, x: round(p.x, d), y: round(p.y, d) })),
    counterHighCount: counterHigh.length,
    counterLow: counterLow.slice(0, 5).map((p) => ({ code: p.code, name: p.name, x: round(p.x, d), y: round(p.y, d) })),
    counterLowCount: counterLow.length,
    points: pairs.map((p) => ({ code: p.code, name: p.name, x: round(p.x, 4), y: round(p.y, 4) })),
  };
}

/** e-Stat の表を読む。鍵はプロセス内でクライアントが使い、出力に残さない。結果は .local に控える */
export async function estat(params: Record<string, string>): Promise<Array<Record<string, string>>> {
  const name = Object.entries(params).map(([k, v]) => `${k}-${v}`).join("_").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 160);
  const file = join(CACHE, `estat_${name}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const { executeHttpRequest } = await import("../../../../packages/estat-api/src/core/client/http-client");
  const { ESTAT_API } = await import("../../../../packages/estat-api/src/core/config");
  const { buildRequestParams } = await import("../../../../packages/estat-api/src/stats-data/repositories/api/build-request-params");
  const values: Array<Record<string, string>> = [];
  let start = "1";
  for (;;) {
    const res = (await executeHttpRequest(ESTAT_API.BASE_URL, "/app/json/getStatsData",
      buildRequestParams({ metaGetFlg: "N", startPosition: start, ...params } as never) as never, 120_000)) as never as { GET_STATS_DATA: { RESULT: { STATUS: number; ERROR_MSG: string }; STATISTICAL_DATA?: { RESULT_INF: { NEXT_KEY?: number }; DATA_INF: { VALUE: Array<Record<string, string>> } } } };
    const body = res.GET_STATS_DATA;
    if (!body.STATISTICAL_DATA) throw new Error(`e-Stat ${params.statsDataId}: ${body.RESULT.ERROR_MSG}`);
    values.push(...[body.STATISTICAL_DATA.DATA_INF.VALUE].flat());
    const next = body.STATISTICAL_DATA.RESULT_INF.NEXT_KEY;
    if (!next) break;
    start = String(next);
  }
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(file, JSON.stringify(values));
  return values;
}

export const sd = (xs: number[]) => {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
};
