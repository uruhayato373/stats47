import "server-only";

import { METRICS_REGISTRY } from "@stats47/data-configs";
import { fetchFromR2AsJson } from "@stats47/r2-storage/server";
import { extractBlogChartSourceReferences } from "@stats47/ranking/survey";

import { blogR2Key } from "../r2-key";

import { extractArticleChartBases } from "./article-survey-taxonomy";

import type { SnapshotRankingRef } from "../types";

type SourceFetcher = (key: string) => Promise<unknown | null>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 年の表記 (2023・"2023"・"2023年度") から 4 桁を取る。読めないときは undefined */
function fourDigitYear(value: unknown): string | undefined {
  return /^(\d{4})(?:年度?)?$/.exec(String(value ?? ""))?.[1];
}

/**
 * 図に描いた年を指標ごとに返す。散布図は両軸の年が違うことがあるので、生成器が全点の照合で決めた `axes` の年を
 * 軸の指標ごとに使い、`year` 1 つを両軸に当てない (.claude/rules/blog-data-schema.md「散布図の軸 axes」)。
 * `yearPinnedReason` (本文がその年そのものを主題として論じる図。特定の年の出来事など) があれば年を返さない
 * (新しい年が出ても古い図として扱わない。指標 → 記事の回遊には残る)。
 */
function chartYearOf(source: unknown, data?: unknown): (rankingKey: string) => string | undefined {
  if (!isRecord(source)) return () => undefined;
  if (typeof source.yearPinnedReason === "string" && source.yearPinnedReason.trim()) return () => undefined;
  const axes = isRecord(source.axes) ? [source.axes.x, source.axes.y].filter(isRecord) : [];
  const byKey = new Map(
    axes.flatMap((axis) => (typeof axis.metricKey === "string" ? [[axis.metricKey, fourDigitYear(axis.year)] as const] : [])),
  );
  // source.json が年を持たない図 (kind: derived など) は、同じ図の data JSON の year を図の年とする
  const year = fourDigitYear(source.year) ?? (isRecord(data) ? fourDigitYear(data.year) : undefined);
  return (rankingKey) => (byKey.has(rankingKey) ? byKey.get(rankingKey) : year);
}

/**
 * 1 枚の図が使う指標と、その図に描いた年。指標は source.json の参照 (rankingKey・xKey/yKey・
 * app/ranking/<key>/ など。抽出の正典は extractBlogChartSourceReferences) のうち、
 * 実在する metric だけを採る。
 */
export function extractChartRankingRefs(source: unknown, data?: unknown): SnapshotRankingRef[] {
  const yearOf = chartYearOf(source, data);
  return extractBlogChartSourceReferences(source)
    .rankingKeys.filter((key) => key in METRICS_REGISTRY)
    .map((rankingKey) => {
      const year = yearOf(rankingKey);
      return year ? { rankingKey, year } : { rankingKey };
    });
}

function extractBodyRankingKeys(content: string): string[] {
  return [...content.matchAll(/\]\(\/ranking\/([a-z0-9-]+)\/?(?:[?#][^)]*)?\)/g)]
    .map((match) => match[1]!)
    .filter((key) => key in METRICS_REGISTRY);
}

/**
 * 記事が使う指標と、図に描いた年。exporter が snapshot の `rankingRefs` に焼く。
 *
 * 2 つの用途がある。① 指標 → 記事の逆引き (ランキング・エリア・テーマから記事への回遊)。
 * ② 図の年と指標の最新年の比較 (新しい年が取り込まれたあとに古い年のままの記事を見つける)。
 * 同じ指標を複数の年で描いた記事は、最も古い年を残す (②で見落とさないため)。本文のリンクだけの指標は年を持たない。
 */
export async function resolveArticleRankingRefs(
  input: { slug: string; content: string },
  fetchSource: SourceFetcher = fetchFromR2AsJson,
): Promise<SnapshotRankingRef[]> {
  const perChart = await Promise.all(
    extractArticleChartBases(input.content).map(async (base) => {
      const source = await fetchSource(blogR2Key(input.slug, `data/${base}.source.json`));
      const refs = extractChartRankingRefs(source);
      if (!refs.some((ref) => !ref.year)) return refs;
      // 年の無い参照があるときだけ data JSON を読む (読むのは年を持たない図に限る)
      return extractChartRankingRefs(source, await fetchSource(blogR2Key(input.slug, `data/${base}.json`)));
    }),
  );
  const byKey = new Map<string, SnapshotRankingRef>();
  for (const ref of perChart.flat()) {
    const prev = byKey.get(ref.rankingKey);
    if (!prev || (ref.year && (!prev.year || ref.year < prev.year))) byKey.set(ref.rankingKey, ref);
  }
  for (const rankingKey of extractBodyRankingKeys(input.content)) {
    if (!byKey.has(rankingKey)) byKey.set(rankingKey, { rankingKey });
  }
  return [...byKey.values()].sort((a, b) => a.rankingKey.localeCompare(b.rankingKey));
}
