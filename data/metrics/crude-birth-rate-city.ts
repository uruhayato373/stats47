import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の粗出生率 (GROWTH-MUNI C1 2026-12-26)。社会・人口統計体系の市区町村表には出生率の系列が無い。都道府県版は crude-birth-rate */
export const crudeBirthRateCity: MetricConfig = {
  "key": "crude-birth-rate-city",
  "title": "粗出生率",
  "subtitle": "人口千人当たり",
  "denominator": { "kind": "population", "per": 1000 },
  "description": "市区町村ごとの1年間の出生数を日本人の人口で割り、人口1,000人当たりで表した値。",
  "note": "人口は同じ年度の1月1日（翌年1月）の住民基本台帳の日本人人口で、人口動態統計の率（10月1日の人口で割る）とは少し異なる。若い世代の多い自治体ほど高くなり、1人の女性が産む子どもの数（合計特殊出生率）とは異なる。人口の少ない自治体は年ごとの変動が大きい。算出：stats47。",
  "unit": "人口千対",
  "category": "population",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {
      "source": {
        "name": "総務省統計局「社会・人口統計体系」市区町村データ",
        "url": "https://www.stat.go.jp/data/ssds/index.htm",
      },
      "dependencies": ["births (A4101)", "resident-registry-population-japanese (A2101)"],
    },
    "displayName": "社会・人口統計体系（人口動態統計・住民基本台帳人口）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": { "from": 2000, "to": 2023 },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "numeratorKey": "births",
    "denominatorKey": "resident-registry-population-japanese",
    "scaleFactor": 1000,
    "description": "出生数を、同じ年度の1月1日の日本人の住民基本台帳人口で割って1,000を掛ける。",
  },
  "isActive": true,
};
