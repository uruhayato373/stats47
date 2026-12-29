#!/usr/bin/env tsx
/**
 * 県ごとの「全国1位〜3位の指標」を、公開中の都道府県ランキングの配信値から作り
 * <output-root>/app/areas/<県>/top-ranks.json へ書く。デプロイのたびに作り直す (deploy-workers.yml)。
 *
 * 使い方: NODE_OPTIONS='--conditions react-server' npx tsx packages/area-profile/src/scripts/generate-area-top-ranks.ts \
 *   --source-base <公開 R2 の URL> --output-root .local/r2
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { fetchPrefectures } from "@stats47/area";
import { getMetricConfig, isCapitalCityValueMetric, METRIC_POLARITY, METRICS_REGISTRY } from "@stats47/data-configs";
import { AREA_HIGHLIGHT_PROMINENCE } from "@stats47/data-configs/ranking-prominence";
import { R2_PUBLIC_ORIGIN, rankingR2Key } from "@stats47/r2-storage/keys";
import { KNOWN_RANKING_KEYS } from "@stats47/ranking/config";

import { candidatesOfMetric, selectAreaTopRanks, type TopRankCandidate } from "../exporters/area-top-ranks";
import {
  buildQualifiedLabel,
  buildSubtitleQualifier,
  HIGHLIGHT_EXCLUDED_KEY_PATTERN,
  MIN_HIGHLIGHT_YEAR,
  parseHighlightYear,
} from "../highlights/select-area-highlights";
import {
  AREA_TOP_RANKS_SCHEMA_VERSION,
  areaTopRanksKeyPath,
  parseAreaTopRanksSnapshot,
} from "../types/top-ranks-snapshot";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const CONCURRENCY = 32;
/** 読めない指標がこの割合を超えたら、欠けた一覧を配らずに止める */
const MAX_UNREADABLE_RATIO = 0.02;
/** ページが空にならない下限。割ったら選び方か配信値が壊れている */
const MIN_ITEMS_PER_AREA = 10;

interface Item {
  rankingKey: string;
  areaType: string;
  title: string;
  readerLabel?: string | null;
  subtitle?: string | null;
  unit: string;
  categoryKey?: string | null;
  isActive: boolean;
  latestYear?: { yearCode: string; yearName: string } | null;
}
interface ValuesFile {
  partitions: { yearCode: string; values: { areaCode: string; value: number | null; rank: number | null }[] }[];
}

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`fetch failed ${response.status}: ${url}`);
      return (await response.json()) as T;
    } catch (error) {
      if (attempt >= 3) throw error;
    }
  }
}

async function main(): Promise<void> {
  const sourceBase = (argValue("--source-base") ?? process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN).replace(/\/$/, "");
  const outputRoot = path.resolve(argValue("--output-root") ?? path.join(REPO_ROOT, ".local", "r2"));
  const all = await fetchJson<{ items: Item[] }>(`${sourceBase}/app/ranking-items/all.json`);
  if (!all) throw new Error("ranking-items/all.json が無い");

  const pool = all.items.filter(
    (item) =>
      item.areaType === "prefecture" &&
      item.isActive &&
      KNOWN_RANKING_KEYS.has(item.rankingKey) &&
      !HIGHLIGHT_EXCLUDED_KEY_PATTERN.test(item.rankingKey) &&
      METRIC_POLARITY[item.rankingKey]?.polarity !== "higher-is-worse" &&
      (parseHighlightYear(item.latestYear?.yearName ?? "") ?? 0) >= MIN_HIGHLIGHT_YEAR,
  );

  const byArea = new Map<string, TopRankCandidate[]>();
  let unreadable = 0;
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < pool.length) {
        const item = pool[next++]!;
        const file = await fetchJson<ValuesFile>(`${sourceBase}/${rankingR2Key(item.rankingKey, "values")}`);
        const latest = file?.partitions.find((p) => p.yearCode === item.latestYear!.yearCode);
        if (!latest) {
          unreadable += 1;
          continue;
        }
        // 県全体でなく県庁所在市の値か。画面の注記と件数の上限に使う
        const config = getMetricConfig(item.rankingKey);
        const isKakei = config ? isCapitalCityValueMetric(config, METRICS_REGISTRY) : false;
        const baseTitle = item.readerLabel || item.title;
        const candidates = candidatesOfMetric({
          rankingKey: item.rankingKey,
          label: buildQualifiedLabel(baseTitle, buildSubtitleQualifier(item.subtitle ?? undefined, isKakei)),
          baseTitle,
          unit: item.unit,
          year: item.latestYear!.yearName,
          category: item.categoryKey ?? "",
          isKakei,
          polarity: METRIC_POLARITY[item.rankingKey]?.polarity ?? null,
          prominence: AREA_HIGHLIGHT_PROMINENCE[item.rankingKey] ?? 0,
          values: latest.values.flatMap((v) =>
            v.value === null || v.rank === null ? [] : [{ areaCode: v.areaCode, value: v.value, rank: v.rank }],
          ),
        });
        for (const [areaCode, candidate] of candidates) {
          byArea.set(areaCode, [...(byArea.get(areaCode) ?? []), candidate]);
        }
      }
    }),
  );
  if (unreadable / pool.length > MAX_UNREADABLE_RATIO) {
    throw new Error(`配信値を読めない指標が多すぎる: ${unreadable} / ${pool.length}`);
  }

  const counts: Record<string, string> = {};
  const outputs = fetchPrefectures().map((pref) => {
    const selected = selectAreaTopRanks(byArea.get(pref.prefCode) ?? []);
    if (selected.first.length + selected.runnerUp.length < MIN_ITEMS_PER_AREA) {
      throw new Error(`${pref.prefName}: 載せる指標が ${MIN_ITEMS_PER_AREA} 件に満たない`);
    }
    counts[pref.prefName] = `${selected.first.length}/${selected.firstCount}+${selected.runnerUp.length}`;
    return parseAreaTopRanksSnapshot({
      schemaVersion: AREA_TOP_RANKS_SCHEMA_VERSION,
      areaCode: pref.prefCode,
      areaName: pref.prefName,
      poolCount: pool.length - unreadable,
      ...selected,
    });
  });
  for (const snapshot of outputs) {
    const target = path.join(outputRoot, ...areaTopRanksKeyPath(snapshot.areaCode).split("/"));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, JSON.stringify(snapshot), "utf8");
  }
  console.log(JSON.stringify({ pool: pool.length, unreadable, files: outputs.length, outputRoot, counts }));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
