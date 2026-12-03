import React, { useEffect, useMemo, useState } from "react";
import { Audio, Sequence, continueRender, delayRender, staticFile } from "remotion";
import type { Topology } from "topojson-specification";

import {
  ReelLastPage,
  SafetyZoneOverlay,
  computePrefectureSilhouette,
  type PrefectureSilhouette,
  type RankingEntry,
  type RankingMeta,
  type ThemeName,
} from "@/shared";
import { SCENE_DURATION } from "@/utils/constants";
import { resolveRankingData } from "@/shared/utils/mock-data";
import { TileGridMapScene } from "../maps/TileGridMapScene";
import { RankCard } from "./RankCard";
import { RankingTitle } from "./RankingTitle";
import { PREFECTURE_TOPOJSON_FILE } from "../../utils/static-files";

/**
 * ショート動作用 Props — React コンポーネントを直接レンダリング
 */
export interface RankingShortProps {
  meta?: RankingMeta;
  /** 上位5件（rank 1-5）のデータ */
  topEntries?: Array<
    RankingEntry & {
      /** 都道府県 SVG パスデータ */
      mapPath?: string;
      mapViewBox?: { x: number; y: number; width: number; height: number };
    }
  >;
  /** 全47都道府県のランキングデータ */
  allEntries?: RankingEntry[];
  musicPath?: string;
  /** テーマ */
  theme?: ThemeName;
  /** プラットフォーム別のバリアント */
  variant?: "instagram";
  /** SNS セーフエリアを表示するか */
  showSafeAreas?: boolean;
  /** AI 生成フックテキスト（15文字以内）。冒頭シーンの赤帯テロップに反映 */
  hookText?: string;
  /** 表示用タイトル。指定時は meta.title を上書きする */
  displayTitle?: string;
  /** D3 カラースキーム名 */
  colorScheme?: string;
  /** カラースキームの種類 */
  colorSchemeType?: "sequential" | "diverging";
  /** diverging スケールの中間値 */
  divergingMidpointValue?: number;
  /** GES背景動画を使用するか */
  gesBackground?: boolean;
}

/**
 * 構成と持続時間を動的に取得するヘルパー
 */
export const getShortTimeline = (_variant: "instagram" = "instagram") => {
  // 上位5件を 1 件 3 秒 (fps=30) で発表し、そのあと静的なタイルマップを出す
  const count = 5;
  const sceneDurations = Array.from({ length: count }, () => 90);

  let currentOffset = SCENE_DURATION.intro;
  const starts = sceneDurations.map((duration) => {
    const start = currentOffset;
    currentOffset += duration;
    return start;
  });

  const mapStart = currentOffset;
  const mapDuration = SCENE_DURATION.mapStatic;
  const lastStart = mapStart + mapDuration;
  const totalDuration = lastStart + SCENE_DURATION.last;

  return { count, sceneDurations, starts, mapStart, mapDuration, lastStart, totalDuration };
};

/**
 * ランキングショート動画 (1080x1920, 9:16)
 *
 * シーン構成:
 * 1. RankingTitle（イントロフック）
 * 2. RankCard 5位〜1位
 * 3. タイルマップ
 * 4. ReelLastPage（エンディング）
 */
export const RankingShort: React.FC<RankingShortProps> = ({
  meta: propsMeta,
  topEntries: propsTopEntries,
  allEntries: propsAllEntries,
  musicPath,
  theme = "dark",
  variant = "instagram",
  showSafeAreas = false,
  hookText,
  displayTitle,
  colorScheme,
  colorSchemeType,
  divergingMidpointValue,
  gesBackground = false,
}) => {
  const { meta, entries, precision } = resolveRankingData({ meta: propsMeta, allEntries: propsAllEntries });
  const title = displayTitle || meta.title;

  const finalAllEntries = entries;
  const bgmPath = musicPath || staticFile("music/bgm.mp3");

  // 上位5件（5位→1位の順）
  const rankCardEntries = useMemo(
    () => [...entries].sort((a, b) => a.rank - b.rank || b.value - a.value).slice(0, 5).reverse(),
    [entries],
  );

  // タイムライン計算
  const { sceneDurations, starts, mapStart, mapDuration, lastStart } = getShortTimeline(variant);

  // 都道府県シルエット
  const [silhouetteHandle] = useState(() => delayRender("Loading TopoJSON for silhouettes"));
  const [silhouetteMap, setSilhouetteMap] = useState<Map<string, PrefectureSilhouette>>(new Map());

  useEffect(() => {
    const handle = silhouetteHandle;

    let cancelled = false;

    async function loadSilhouettes() {
      try {
        const url = staticFile(PREFECTURE_TOPOJSON_FILE);
        const res = await fetch(url);
        const topology = (await res.json()) as Topology;

        if (cancelled) return;

        const map = new Map<string, PrefectureSilhouette>();
        for (const entry of rankCardEntries) {
          if (map.has(entry.areaCode)) continue;
          const sil = computePrefectureSilhouette(topology, entry.areaCode);
          if (sil) map.set(entry.areaCode, sil);
        }

        setSilhouetteMap(map);
        continueRender(handle);
      } catch (err) {
        console.error("Failed to load TopoJSON for silhouettes:", err);
        continueRender(handle);
      }
    }

    loadSilhouettes();
    return () => { cancelled = true; };
  }, [silhouetteHandle, rankCardEntries]);

  return (
    <>
      <Audio src={bgmPath} />

      {/* 冒頭フック: RankingTitle */}
      <Sequence
        from={0}
        durationInFrames={SCENE_DURATION.intro}
        name="Intro"
      >
        <RankingTitle
          titleMain={title}
          titleSub={`${meta.yearName || "最新"} 都道府県ランキング`}
          catchphrase1="1位はあの県...⁉︎"
          catchphrase2="あなたの地元は何位？"
          theme={theme}
          hookText={hookText}
        />
      </Sequence>

      {/* ランク発表 */}
          {rankCardEntries.map((entry, i) => (
            <Sequence
              key={entry.areaCode}
              from={starts[i]}
              durationInFrames={sceneDurations[i]}
              name={`Rank ${entry.rank}`}
            >
              <RankCard
                title={title}
                rank={entry.rank}
                areaName={entry.areaName}
                value={entry.value}
                unit={meta.unit}
                precision={precision}
                totalCount={entries.length}
                theme={theme}
                animated
                prefSilhouette={silhouetteMap.get(entry.areaCode)}
                areaCode={entry.areaCode}
                gesBackground={gesBackground}
              />
            </Sequence>
          ))}

      {/* 静的タイルマップシーン */}
          <Sequence from={mapStart} durationInFrames={mapDuration} name="TileGridMap">
            <TileGridMapScene
              entries={finalAllEntries}
              meta={meta}
              theme={theme}
              mode="static"
              precision={precision}
              hookText={hookText}
              colorScheme={colorScheme}
              colorSchemeType={colorSchemeType}
              divergingMidpointValue={divergingMidpointValue}
            />
          </Sequence>

      {/* エンディング */}
      <Sequence
        from={lastStart}
        durationInFrames={SCENE_DURATION.last}
        name="CTA"
      >
        <ReelLastPage theme={theme} variant={variant} />
      </Sequence>

      {/* セーフエリア表示 (開発用) */}
      {showSafeAreas && <SafetyZoneOverlay />}
    </>
  );
};
