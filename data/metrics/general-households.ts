import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalHouseholds: MetricConfig = {
  "key": "general-households",
  "title": "一般世帯数",
  "unit": "万世帯",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A06103",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004065901",
    "cdCat01": "1",
    "cdTab": "2025_13",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065901",
    "valueScale": 0.0001
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025,
    ],
  },
  "supplementalSources": [
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065865",
        "cdTab": "2025_16",
        "cdCat01": "0",
        "cdCat02": "00",
        "cdCat03": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065865"
      },
      "valueScale": 0.0001,
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065865）から直接取る。一般世帯数（世帯）を万世帯へ換算する。2020年は旧表 0003445105 で同じ定義の一般世帯数が社会・人口統計体系の値（万世帯の整数）と47都道府県すべて四捨五入で一致することを確認済み (2026-12-17)。",
      "entities": [
        "prefecture"
      ]
    }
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
        "unit": "万世帯/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "万世帯/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
