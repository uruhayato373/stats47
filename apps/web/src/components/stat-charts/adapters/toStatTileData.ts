import { extractYearsFromStats } from "./extract-years-from-stats";

import type { StatTileData } from "../types/visualization";
import type { StatsSchema } from "@stats47/types";

/**
 * e-Stat 生データから最新値 + 前年比を抽出（数値タイル用）
 */
export function toStatTileData(rawData: StatsSchema[]): StatTileData {
  if (rawData.length === 0) {
    return { value: null, unit: null, year: null, changeRate: null, changeDirection: null };
  }

  const years = extractYearsFromStats(rawData);
  if (years.length === 0) {
    return { value: null, unit: null, year: null, changeRate: null, changeDirection: null };
  }

  const latestYear = years[0];
  const target = rawData.find((d) => d.yearCode === latestYear.yearCode);

  if (!target) {
    return { value: null, unit: null, year: null, changeRate: null, changeDirection: null };
  }

  let changeRate: number | null = null;
  let changeDirection: StatTileData["changeDirection"] = null;

  if (years.length >= 2) {
    const prevYear = years[1];
    const prevTarget = rawData.find((d) => d.yearCode === prevYear.yearCode);
    if (prevTarget && prevTarget.value !== null && prevTarget.value !== 0 && target.value !== null) {
      const rate = ((target.value - prevTarget.value) / Math.abs(prevTarget.value)) * 100;
      changeRate = Math.round(rate * 10) / 10;
      // 向きは表示する丸めた値で決める。丸める前の値で決めると「0%」が増加の色と矢印で出る (2026-12-21)
      changeDirection = changeRate > 0 ? "increase" : changeRate < 0 ? "decrease" : "neutral";
    }
  }

  return {
    value: target.value,
    unit: target.unit ?? null,
    year: latestYear.yearName || latestYear.yearCode,
    changeRate,
    changeDirection,
  };
}
