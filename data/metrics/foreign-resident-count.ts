import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignResidentCount: MetricConfig = {
  "key": "foreign-resident-count",
  "title": "外国人人口",
  "subtitle": "総数",
  "description": "国勢調査で日本国籍以外に分類された、調査地域に常住する人の総数です。",
  "note": "日本と外国の両方の国籍を持つ人は日本人に分類されます。外国人総数には無国籍・国名不詳を含みます。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A1700",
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
        "statsDataId": "0004066049",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat02": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066049",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004066049）から直接取る (単一の分類)。2020年は旧表 0003445244 の同じ分類で社会・人口統計体系の値と市区町村 1905/1911 一致を確認済み (2026-12-17)。残りは 2020年が 0 で表が「-」の 5 地域と浜松市天竜区 (22140) の 1 地域 (2020年の表に同じコードが無い)。2025年の表で「-」(該当なし) の 1 地域は欠測になる。",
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
  "groupKey": "foreign-resident-count",
  "isActive": true,
};
