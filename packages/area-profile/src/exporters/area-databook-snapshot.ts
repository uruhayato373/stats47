import "server-only";

import {
  collectTemplateMetricKeys,
  listAllMetrics,
  AREA_DATABOOK_TEMPLATE,
  METRIC_POLARITY,
} from "@stats47/data-configs";
import { AREA_HIGHLIGHT_PROMINENCE } from "@stats47/data-configs/ranking-prominence";
import { KNOWN_RANKING_KEYS } from "@stats47/ranking/config";
import { readRankingItemFromR2, listRankingValues } from "@stats47/ranking/server";
import { logger } from "@stats47/logger/server";
import { writeR2Staging } from "@stats47/r2-storage/server";
import { readJapanSeries } from "@stats47/stats-r2/readers";

import agriOutputTop from "../../../../data/areas/agri-output-top.json";
import { assertAreaHighlightsHealthy } from "../highlights/check-area-highlights";
import {
  KAKEI_TOP_RANK_LIMIT,
  groupKakeiItemKeys,
  pickKakeiTopItems,
  type KakeiTopCandidate,
} from "./kakei-top-items";
import { resolveNationalComparison } from "./national-comparison";
import {
  buildQualifiedLabel,
  buildSubtitleQualifier,
  collectHighlightCandidateKeys,
  computeMargin,
  detectRankDirection,
} from "../highlights/select-area-highlights";
import type {
  AreaDatabookSnapshot,
  DatabookHighlightMeta,
  DatabookMetricValue,
} from "../types/databook-snapshot";
import { AREA_DATABOOK_SCHEMA_VERSION, areaDatabookKeyPath } from "../types/databook-snapshot";
import type { RankedValue } from "../highlights/select-area-highlights";
import type { RankingItem } from "@stats47/ranking";

const AREA_TYPE = "prefecture";

const AGRI_BY_AREA = new Map(agriOutputTop.prefectures.map((p) => [p.areaCode, p.items]));

export function buildAgriTop10(areaCode: string): Pick<AreaDatabookSnapshot, "agriTop10" | "agriTop10Source"> {
  const items = AGRI_BY_AREA.get(areaCode);
  if (!items) throw new Error(`農業産出額の上位品目が台帳に無い: ${areaCode}`);
  const { year, name, url } = agriOutputTop.source;
  return {
    agriTop10: items.map((item) => ({ ...item, unit: agriOutputTop.unit })),
    agriTop10Source: { year, name, url },
  };
}

export interface ExportAreaDatabookSnapshotResult {
  files: number;
  metricsResolved: number;
  metricsMissing: string[];
  totalSizeBytes: number;
  durationMs: number;
}

export interface BuildAreaDatabookOptions {
  /** 指定した県コードのみ計算する (dev の 1 県補完用)。未指定なら全 47 県。 */
  areaCodes?: string[];
}

/**
 * template が参照する指標の値+全国順位を R2 values.json から計算し、県ごとの snapshot を返す
 * (R2 へは書かない・pure)。exporter と dev の in-memory 補完で共有する。
 *
 * 農業産出額 上位品目 (agriTop10) は台帳 areas.agri-output-top から焼き込む。
 */
export async function buildAreaDatabookSnapshots(
  opts: BuildAreaDatabookOptions = {},
): Promise<{ snapshots: AreaDatabookSnapshot[]; metricsResolved: number; metricsMissing: string[] }> {
  const templateKeys = collectTemplateMetricKeys(AREA_DATABOOK_TEMPLATE);
  const highlightKeys = new Set(collectHighlightCandidateKeys(AREA_DATABOOK_TEMPLATE));
  const areaFilter = opts.areaCodes ? new Set(opts.areaCodes) : null;

  const byArea = new Map<string, { areaName: string; metrics: Record<string, DatabookMetricValue> }>();
  const metricsMissing: string[] = [];
  let metricsResolved = 0;

  // template が参照する 58 指標だけを per-key で読む (全 item を列挙しない)。
  for (const key of templateKeys) {
    const itemResult = await readRankingItemFromR2(key, AREA_TYPE);
    const item = itemResult.success ? itemResult.data : null;
    const yearCode = item?.latestYear?.yearCode;
    if (!item || !yearCode) {
      metricsMissing.push(key);
      continue;
    }
    const valuesResult = await listRankingValues(key, AREA_TYPE, yearCode);
    if (!valuesResult.success || valuesResult.data.length === 0) {
      metricsMissing.push(key);
      continue;
    }

    // 全国との対比値: 同じ年の公式の全国値、無ければ 47 県 (area フィルタ前の全数) の単純平均
    const nums = valuesResult.data
      .map((rv) => rv.value)
      .filter((v): v is number => v !== null);
    const national = resolveNationalComparison(nums, await readJapanSeries(key), yearCode);

    const ranked = valuesResult.data
      .filter((rv) => rv.value !== null && rv.rank >= 1)
      .map((rv) => ({ rank: rv.rank, value: rv.value as number }));
    const highlightBase = highlightKeys.has(key) ? buildHighlightBase(key, item, ranked) : null;

    for (const rv of valuesResult.data) {
      if (rv.value === null) continue;
      if (areaFilter && !areaFilter.has(rv.areaCode)) continue;
      const entry = byArea.get(rv.areaCode) ?? { areaName: rv.areaName, metrics: {} };
      entry.metrics[key] = {
        value: rv.value,
        rank: rv.rank,
        year: item.latestYear!.yearName,
        unit: item.unit,
        nationalAvg: national.value,
        nationalAvgKind: national.kind,
        ...(highlightBase
          ? { highlight: { ...highlightBase, margin: computeMargin(ranked, rv.rank) } }
          : {}),
      };
      byArea.set(rv.areaCode, entry);
    }
    metricsResolved += 1;
  }

  const kakeiCandidates = await collectKakeiTopCandidates(areaFilter);

  const now = new Date().toISOString();
  const snapshots: AreaDatabookSnapshot[] = [...byArea.entries()].map(
    ([areaCode, entry]) => ({
      schemaVersion: AREA_DATABOOK_SCHEMA_VERSION,
      areaCode,
      areaName: entry.areaName,
      metrics: entry.metrics,
      ...buildAgriTop10(areaCode),
      kakeiTopItems: pickKakeiTopItems(kakeiCandidates.get(areaCode) ?? []),
      generatedAt: now,
    }),
  );
  return { snapshots, metricsResolved, metricsMissing };
}

/** 家計調査の指標を R2 から並行して読む本数。 */
const KAKEI_READ_CONCURRENCY = 12;

/**
 * 家計調査の品目 (kakeiDetailItemCode) の指標すべての最新年を読み、県ごとに全国 3 位以内の候補を集める。
 * 公開中 (KNOWN_RANKING_KEYS) の指標だけを対象にする (県ページからのリンク先が無い品目を出さない)。
 * 読めなかった指標は候補に入れない。
 */
async function collectKakeiTopCandidates(
  areaFilter: Set<string> | null,
): Promise<Map<string, KakeiTopCandidate[]>> {
  const groups = groupKakeiItemKeys(listAllMetrics().filter((m) => m.isActive === true));
  const targets = [...groups.entries()].flatMap(([itemCode, keys]) =>
    keys.filter((key) => KNOWN_RANKING_KEYS.has(key)).map((key) => ({ itemCode, key })),
  );
  const candidatesByArea = new Map<string, KakeiTopCandidate[]>();
  let unreadable = 0;

  for (let start = 0; start < targets.length; start += KAKEI_READ_CONCURRENCY) {
    await Promise.all(
      targets.slice(start, start + KAKEI_READ_CONCURRENCY).map(async ({ itemCode, key }) => {
        const itemResult = await readRankingItemFromR2(key, AREA_TYPE);
        const item = itemResult.success ? itemResult.data : null;
        const latest = item?.latestYear;
        if (!item || !latest?.yearCode) {
          unreadable += 1;
          return;
        }
        const valuesResult = await listRankingValues(key, AREA_TYPE, latest.yearCode);
        if (!valuesResult.success || valuesResult.data.length === 0) {
          unreadable += 1;
          return;
        }
        const ranked: RankedValue[] = valuesResult.data
          .filter((rv) => rv.value !== null && rv.rank >= 1)
          .map((rv) => ({ rank: rv.rank, value: rv.value as number }));
        for (const rv of valuesResult.data) {
          if (rv.value === null || rv.rank < 1 || rv.rank > KAKEI_TOP_RANK_LIMIT) continue;
          if (areaFilter && !areaFilter.has(rv.areaCode)) continue;
          const list = candidatesByArea.get(rv.areaCode) ?? [];
          list.push({
            itemCode,
            rankingKey: key,
            label: item.readerLabel || item.title || item.rankingName || key,
            value: rv.value,
            unit: item.unit,
            year: latest.yearName,
            rank: rv.rank,
            ranked,
          });
          candidatesByArea.set(rv.areaCode, list);
        }
      }),
    );
  }
  if (unreadable > 0) {
    logger.warn({ unreadable, targets: targets.length }, "家計調査の上位品目: R2 から読めない指標があり候補に入れなかった");
  }
  return candidatesByArea;
}

/**
 * 県の「特徴」に出す出典名。空だと特徴の候補から外れる (select-area-highlights)。
 * e-Stat 以外の取得元 (例: 農水省の食料自給率) は出典名を sourceConfig.source にだけ持つので、最後にそれを見る
 * (2026-12-06。11-30 に食料自給率の取得元を切り替えた後、静岡県の下位が 3 件になり全県の更新が止まった)。
 */
export function resolveHighlightSource(
  item: Pick<RankingItem, "source" | "attribution" | "sourceConfig">,
): string {
  return (
    item.source?.name ||
    item.attribution?.compilation?.name ||
    item.attribution?.originalSurveys?.[0]?.name ||
    item.sourceConfig?.source?.name ||
    ""
  );
}

/** item.json から県の「特徴」の候補メタ (県に依存しない部分) を作る。margin は県ごとに足す。 */
function buildHighlightBase(
  key: string,
  item: RankingItem,
  ranked: { rank: number; value: number }[],
): Omit<DatabookHighlightMeta, "margin"> {
  const isKakei = item.sourceConfig?.recipe?.kind === "kakei-chousa";
  const baseLabel = item.readerLabel || item.title || item.rankingName || key;
  const subtitle = item.subtitle || undefined;
  const source = resolveHighlightSource(item);
  return {
    label: buildQualifiedLabel(baseLabel, buildSubtitleQualifier(subtitle, isKakei)),
    ...(subtitle ? { subtitle } : {}),
    category: item.categoryKey ?? "",
    source,
    isKakei,
    prominence: AREA_HIGHLIGHT_PROMINENCE[key] ?? 0,
    polarity: METRIC_POLARITY[key]?.polarity ?? null,
    published: KNOWN_RANKING_KEYS.has(key),
    rankedCount: ranked.length,
    rankDirection: detectRankDirection(ranked),
  };
}

/**
 * 県データブック snapshot を R2 `app/areas/{areaCode}/databook.json` に保存する。
 *
 * 完全DBレス (R2 直接計算・使い捨て)。ページはこの 1 ファイルを 1 read するだけで
 * ranked-kpi / gender-paired グリッドを描画できる (estatParams ライブ取得は推移チャートのみ)。
 */
export async function exportAreaDatabookSnapshot(): Promise<ExportAreaDatabookSnapshotResult> {
  const startedAt = Date.now();
  const { snapshots, metricsResolved, metricsMissing } = await buildAreaDatabookSnapshots();
  // 生成直後に 47 県の「特徴」を検査し、違反があれば R2 へ 1 件も書かずに止める。
  assertAreaHighlightsHealthy(snapshots, { publishedKeys: KNOWN_RANKING_KEYS });

  let totalSizeBytes = 0;
  let files = 0;
  await Promise.all(
    snapshots.map(async (snapshot) => {
      const result = await writeR2Staging(
        areaDatabookKeyPath(snapshot.areaCode),
        JSON.stringify(snapshot),
      );
      totalSizeBytes += result.size;
      files += 1;
    }),
  );

  const durationMs = Date.now() - startedAt;
  logger.info(
    { files, metricsResolved, metricsMissing, totalSizeBytes, durationMs },
    "area_databook snapshot (完全DBレス) を R2 に保存しました",
  );
  return { files, metricsResolved, metricsMissing, totalSizeBytes, durationMs };
}
