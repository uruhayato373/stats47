/**
 * 県別解説 (prefectureCommentary) のうち、目立たない県の文を観測値から決定的に作る (2026-12-08 オーナー決定)。
 *
 * なぜ要るか: 県別解説は出力の約 8 割 (47 県 × 60〜120 字) で、出力は生成費用の約 6 割を占める
 * (history.csv の 12-08 の 8 run)。中位の県の解説は「順位帯・地方内の位置・比較基準値との距離・前後の県との間隔」の
 * 組み合わせで、どれも観測値から計算できる。AI には上位・下位の注目県だけを書かせ、残りはここで作る。
 *
 * 約束:
 *   - 文に数字を書かない (順位と値はページの表が出す。数字を書くと監査の数値照合に触れる)
 *   - 60〜120 字・ですます調・括弧と因果の言い回しを使わない (監査の床と同じ)
 *   - 地方内の位置は AI に渡す地方別の順位表と同じ関数 (regionPositionLabel) で決める
 *   - 対象が 20 県未満の指標は全県を AI が書く (上位・下位の 5 県ずつで大半が埋まるため)
 */
import { REGIONS, fetchPrefectures } from "@stats47/area";
import { prefectureShortName } from "@stats47/area/short-name";

import { regionPositionLabel } from "./prompts/region-rank-text";

/** 上位・下位それぞれで AI に書かせる県の数 */
export const NOTABLE_EACH_END = 5;
/** これより県の数が少ない指標は全県を AI が書く */
export const MIN_ROWS_FOR_TEMPLATE = 20;

export interface CommentaryRow {
  rank: number;
  areaName: string;
  value: number;
}

/** 監査の床 (audit-ai-content.mjs の PREF_COMMENTARY_LEN.min) と同じ */
const MIN_CHARS = 60;
const jpLength = (text: string) => text.replace(/\s/g, "").length;
const normalize = (name: string) => prefectureShortName(name.trim());
const byRank = <T extends CommentaryRow>(rows: readonly T[]) => [...rows].sort((a, b) => a.rank - b.rank);

/** AI に解説を書かせる県 (順位順)。少ない指標は全県 */
export function selectCommentaryTargets(rows: readonly CommentaryRow[]): string[] {
  const sorted = byRank(rows);
  if (sorted.length < MIN_ROWS_FOR_TEMPLATE) return sorted.map((row) => row.areaName);
  return [...sorted.slice(0, NOTABLE_EACH_END), ...sorted.slice(-NOTABLE_EACH_END)].map((row) => row.areaName);
}

interface RegionPlace {
  regionName: string;
  label: string;
  leader: string;
  size: number;
}

function regionPlaces(rows: readonly CommentaryRow[]): Map<string, RegionPlace> {
  const codeToName = new Map(fetchPrefectures().map((p) => [p.prefCode, p.prefName]));
  const byName = new Map(rows.map((row) => [normalize(row.areaName), row]));
  const places = new Map<string, RegionPlace>();
  for (const region of REGIONS) {
    const members = region.prefectures
      .map((code) => byName.get(normalize(codeToName.get(code) ?? "")))
      .filter((row): row is CommentaryRow => Boolean(row))
      .sort((a, b) => a.rank - b.rank);
    for (const row of members) {
      const first = 1 + members.filter((m) => m.rank < row.rank).length;
      const last = members.filter((m) => m.rank <= row.rank).length;
      places.set(normalize(row.areaName), {
        regionName: region.regionName,
        label: regionPositionLabel(first, members.length, last),
        leader: members[0].areaName,
        size: members.length,
      });
    }
  }
  return places;
}

const REGION_WORD: Record<string, string> = {
  最上位: "最も上位",
  最下位: "最も下位",
  上半分: "上半分",
  下半分: "下半分",
  ちょうど真ん中: "ちょうど真ん中",
  地方内はすべて同値: "ほかの県と同じ値",
};

function band(rank: number, count: number): string {
  const share = (rank - 1) / count;
  if (share < 1 / 3) return "上位";
  if (share >= 2 / 3) return "下位";
  return "中位";
}

/** 比較基準値との距離 (大きく上回る / 上回る / 近い / 下回る / 大きく下回る) */
function distance(value: number, average: number, spread: number): "大きく上回る" | "上回る" | "近い" | "下回る" | "大きく下回る" {
  const scale = Math.abs(average) > spread * 0.05 ? Math.abs(average) : spread;
  const deviation = scale > 0 ? (value - average) / scale : 0;
  if (deviation >= 0.3) return "大きく上回る";
  if (deviation >= 0.05) return "上回る";
  if (deviation <= -0.3) return "大きく下回る";
  if (deviation <= -0.05) return "下回る";
  return "近い";
}

function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * 全県の定型文を作る (AI が書く県の分も作る。使うかは呼び元が決める)。
 * 文型は順位で 3 通りに回し、同じ書き出しが続かないようにする。
 */
export function buildTemplateCommentaries(
  rows: readonly CommentaryRow[],
  average: number,
  averageLabel: string,
): Map<string, string> {
  const sorted = byRank(rows);
  const places = regionPlaces(sorted);
  const values = sorted.map((row) => row.value);
  const spread = Math.max(...values) - Math.min(...values);
  const gaps = sorted.slice(1).map((row, i) => Math.abs(row.value - sorted[i].value));
  const typicalGap = medianOf(gaps);
  const out = new Map<string, string>();

  sorted.forEach((row, index) => {
    const place = places.get(normalize(row.areaName));
    const regionWord = place ? REGION_WORD[place.label] : undefined;
    const regionName = place ? `${place.regionName}地方` : "";
    const b = band(row.rank, sorted.length);
    const variant = index % 3;

    let first: string;
    if (!place || !regionWord) first = `全国の順位では${b}帯に位置します。`;
    else if (variant === 0) first = `全国では${b}帯に位置し、${regionName}の中では${regionWord}です。`;
    else if (variant === 1) first = `${regionName}の中では${regionWord}で、全国の順位では${b}帯にあたります。`;
    else first = `${b}帯に入り、${regionName}の中では${regionWord}にあります。`;

    const d = distance(row.value, average, spread);
    const second =
      index % 2 === 0
        ? d === "近い"
          ? `比較の基準となる${averageLabel}に近い水準です。`
          : `比較の基準となる${averageLabel}を${d}水準です。`
        : `${averageLabel}と比べると${d === "近い" ? "ほぼ並ぶ" : d}位置にあります。`;

    const neighbours = [sorted[index - 1], sorted[index + 1]].filter(Boolean).map((other) => Math.abs(other.value - row.value));
    const nearest = neighbours.length ? Math.min(...neighbours) : 0;
    let third: string;
    if (typicalGap > 0 && nearest <= typicalGap * 0.3) third = "前後の順位の県とは僅差で並んでいます。";
    else if (typicalGap > 0 && nearest >= typicalGap * 2.5) third = "前後の順位の県とは差が開いた位置にあります。";
    else third = "前後の順位の県とは目立った開きのない間隔で並んでいます。";
    const leader =
      place && place.size > 1 && normalize(place.leader) !== normalize(row.areaName)
        ? `地方内では${place.leader}が最も上位です。`
        : "";

    // 3 文で 60 字に届かないとき (比較基準値の呼び名が短い「全国値」など) だけ、地方の首位の県を添える
    const base = `${first}${second}${third}`;
    const text = jpLength(base) >= MIN_CHARS || !leader ? base : `${base}${leader}`;
    out.set(normalize(row.areaName), text);
  });
  return out;
}

type Item = Record<string, unknown> & { areaName?: unknown; commentary?: unknown };

/**
 * AI の県別解説 (注目県だけ) に、残りの県の定型文を足して順位順の全件にする。
 * 定型文の項目には generatedBy: "template" を付ける (審査で本文を省くため。公開前に stripTemplateMarkers で外す)。
 * AI が注目県を書き漏らしたときは定型文で埋め、missing で返す。
 */
export function applyCommentaryTemplate<T extends { prefectureCommentary?: unknown }>(
  parsed: T,
  rows: readonly CommentaryRow[],
  average: number,
  averageLabel: string,
): { parsed: T; templated: number; missing: string[] } {
  const targets = new Set(selectCommentaryTargets(rows).map(normalize));
  if (targets.size === rows.length) return { parsed, templated: 0, missing: [] };
  const aiItems = ((parsed.prefectureCommentary as { items?: Item[] } | undefined)?.items ?? []).filter(
    (item): item is Item => Boolean(item) && typeof item === "object",
  );
  const aiByName = new Map(
    aiItems
      .filter(
        (item) =>
          item.generatedBy !== "template" && typeof item.areaName === "string" && targets.has(normalize(item.areaName)),
      )
      .map((item) => [normalize(item.areaName as string), item]),
  );
  const templates = buildTemplateCommentaries(rows, average, averageLabel);
  const missing: string[] = [];
  let templated = 0;
  const items = byRank(rows).map((row) => {
    const key = normalize(row.areaName);
    const ai = targets.has(key) ? aiByName.get(key) : undefined;
    if (ai) return ai;
    if (targets.has(key)) missing.push(row.areaName);
    templated += 1;
    return { areaName: row.areaName, commentary: templates.get(key) ?? "", generatedBy: "template" };
  });
  return { parsed: { ...parsed, prefectureCommentary: { items } }, templated, missing };
}

const commentaryItems = (parsed: { prefectureCommentary?: unknown }): Item[] | null => {
  const items = (parsed.prefectureCommentary as { items?: unknown } | undefined)?.items;
  return Array.isArray(items) ? (items as Item[]) : null;
};

/** 審査に渡す形: 定型文の項目は本文を省き、順位・値だけを残す (照合表の平均と県数は全県で数える) */
export function commentaryForCritic<T extends { prefectureCommentary?: unknown }>(parsed: T): T {
  const items = commentaryItems(parsed);
  if (!items) return parsed;
  return {
    ...parsed,
    prefectureCommentary: {
      items: items.map((item) => {
        if (item.generatedBy !== "template") return item;
        const { commentary: _omitted, ...rest } = item;
        return rest;
      }),
    },
  };
}

/** 公開する前に印を外す */
export function stripTemplateMarkers<T extends { prefectureCommentary?: unknown }>(parsed: T): T {
  const items = commentaryItems(parsed);
  if (!items) return parsed;
  return {
    ...parsed,
    prefectureCommentary: {
      items: items.map((item) => {
        if (item.generatedBy !== "template") return item;
        const { generatedBy: _marker, ...rest } = item;
        return rest;
      }),
    },
  };
}
