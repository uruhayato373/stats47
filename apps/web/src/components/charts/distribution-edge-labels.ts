/**
 * 分布のビン (binMunicipalityValues 由来) の横軸の両端のラベル。
 * ランキングページのヒストグラム (DistributionHistogram) とテーマ一覧カードのミニチャート (MiniDistributionBars) が共用する。
 * 裾を畳んだビンは「N 未満」「N 以上」と書く。
 */

import { formatReadableMagnitude, parseUnit } from "@stats47/data-configs/unit";

export interface DistributionEdgeBin {
  x0: number;
  x1: number;
  isOverflow: boolean;
  isUnderflow: boolean;
}

// 軸端のスケールラベル。既定丸め (有効 2 桁: 46万 / 2.3万) で十分
const compactFormat = new Intl.NumberFormat("ja-JP", { notation: "compact" });

export function formatDistributionValue(value: number): string {
  return compactFormat.format(value);
}

/**
 * 値と単位を続けて書く。単位が「百万円」「千円」のように桁の接頭辞を持つときは、
 * 短縮表記と重ねると「167万百万円」になって読めないので、本文と同じ万・億・兆の書き方
 * (formatReadableMagnitude: 1.7兆円 / 318.1万円) に寄せる (UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-20261206)。
 */
export function formatDistributionValueWithUnit(value: number, unit: string): string {
  if (parseUnit(unit).scaleExponent > 0) return formatReadableMagnitude(value, unit);
  return `${compactFormat.format(value)}${unit}`;
}

/** unit は表示用に整えた単位 (formatUnitForDisplay の結果) を渡す。ビンが無ければ null */
export function distributionEdgeLabels(
  bins: readonly DistributionEdgeBin[],
  unit: string,
): { min: string; max: string } | null {
  const first = bins[0];
  const last = bins.at(-1);
  if (!first || !last) return null;
  return {
    min: first.isUnderflow
      ? `${formatDistributionValueWithUnit(first.x1, unit)} 未満`
      : formatDistributionValueWithUnit(first.x0, unit),
    max: last.isOverflow
      ? `${formatDistributionValueWithUnit(last.x0, unit)} 以上`
      : formatDistributionValueWithUnit(last.x1, unit),
  };
}
