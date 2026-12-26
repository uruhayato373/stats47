import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の2050年の推計人口 (2025年=100)。推計人口の実数の順位は今の人口の多さをほぼ写すので、減り方で比べる (GROWTH-MUNI C1 2026-12-26) */
export const projectedPopulationIndex2050City: MetricConfig = {
  "key": "projected-population-index-2050-city",
  "title": "将来推計人口の指数",
  "subtitle": "2050年・2025年を100とした値",
  "description": "国立社会保障・人口問題研究所の地域別将来推計人口（令和5年推計）で、2050年の人口を2025年の推計人口で割り、2025年を100として表した値。",
  "note": "2020年の国勢調査をもとにした推計で、2025年の人口も実績ではなく推計値。福島県の浜通りの13市町村は1つの地域としてまとめて推計されているため、自治体ごとの値が無い。算出：stats47。",
  "unit": "指数",
  "category": "population",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {
      "source": {
        "name": "総務省統計局「社会・人口統計体系」市区町村データ",
        "url": "https://www.stat.go.jp/data/ssds/index.htm",
      },
      "dependencies": ["projected-population-2050-city (A191007)", "projected-population-2025-city (A191002)"],
    },
    "displayName": "社会・人口統計体系（日本の地域別将来推計人口）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": { "years": [2023] },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "numeratorKey": "projected-population-2050-city",
    "denominatorKey": "projected-population-2025-city",
    "scaleFactor": 100,
    "description": "2050年の推計人口を、同じ令和5年推計の2025年の推計人口で割って100を掛ける。",
  },
  "isActive": true,
};
