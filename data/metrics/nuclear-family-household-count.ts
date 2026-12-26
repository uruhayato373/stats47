import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nuclearFamilyHouseholdCount: MetricConfig = {
  "key": "nuclear-family-household-count",
  "title": "核家族世帯数",
  "unit": "世帯",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A810102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065865",
        "cdTab": "2025_16",
        "cdCat01": "0",
        "cdCat02": "00",
        "cdCat03": "11",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065865",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065865）から直接取る。世帯の家族類型「核家族世帯」の一般世帯数。2020年は旧表 0003445105 の同じ分類で、社会・人口統計体系の値と市区町村 1,909 件（浜松市の再編後の2区と天竜区、双葉町を除く全件）が一致することを確認済み (2026-12-26)。2025年は1,913件すべてに値がある。都道府県の値は変えない。",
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "世帯/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "世帯/100km²",
        "decimalPlaces": 2,
      }
    ]
  },
  "isActive": true,
};
