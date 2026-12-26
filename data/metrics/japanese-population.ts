import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const japanesePopulation: MetricConfig = {
  "key": "japanese-population",
  "title": "日本人人口",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A1102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 1975,
    "to": 2025,
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004066049",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat02": "2",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066049",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004066049）から直接取る。国籍「日本人」の人口で、日本人・外国人の別「不詳」は含まない。2020年は旧表 0003445244 の同じ分類で、社会・人口統計体系の値と市区町村 1,909 件（浜松市の再編後の2区と天竜区、双葉町を除く全件）が一致することを確認済み (2026-12-26)。2025年は1,913件すべてに値がある。都道府県の値は変えない。",
      "entities": ["city"],
    },
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "人/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "人/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
