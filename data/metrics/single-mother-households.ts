import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singleMotherHouseholds: MetricConfig = {
  "key": "single-mother-households",
  "title": "母子世帯数",
  "subtitle": "総数",
  "unit": "世帯",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A8401",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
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
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004066033",
        "cdTab": "2025_16",
        "cdCat01": "1",
        "cdCat02": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066033",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004066033）から直接取る (単一の分類)。2020年は旧表 0003445226 の同じ分類で社会・人口統計体系の値と市区町村 1904/1911 一致を確認済み (2026-12-17)。残りは 2020年が 0 で表が「-」の 6 地域と浜松市天竜区 (22140) の 1 地域 (2020年の表に同じコードが無い)。2025年の表で「-」(該当なし) の 6 地域は欠測になる。",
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
        "unit": "世帯/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "世帯/100km²",
        "decimalPlaces": 2,
      },
      {
        "type": "series",
        "metric": "single-mother-households-age-15-24",
        "label": "15〜24歳",
      },
      {
        "type": "series",
        "metric": "single-mother-households-age-25-34",
        "label": "25〜34歳",
      },
      {
        "type": "series",
        "metric": "single-mother-households-age-35-44",
        "label": "35〜44歳",
      },
      {
        "type": "series",
        "metric": "single-mother-households-age-45-54",
        "label": "45〜54歳",
      },
      {
        "type": "series",
        "metric": "single-mother-households-age-55plus",
        "label": "55歳以上",
      },
    ],
  },
  "isActive": true,
};
