import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyCoupleOnlyHouseholdRatio: MetricConfig = {
  "key": "elderly-couple-only-household-ratio",
  "title": "高齢夫婦のみの世帯の割合",
  "description": "夫が65歳以上、妻が60歳以上の夫婦のみの世帯数を一般世帯数で除して100を掛けた割合です。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A06302",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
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
        "statsDataId": "0004065903",
        "cdTab": "2025_16",
        "cdCat01": "0",
        "axisRatio": { "axis": "cat02", "numeratorCodes": ["R2"], "denominatorCodes": ["0"] },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065903",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065903）の実数から率を作る。旧表 0003445080 の同じ分類 (夫65歳以上妻60歳以上の夫婦のみの世帯 ÷ 一般世帯総数) を小数 2 桁で再計算すると市区町村 1909/1910 が一致 (社会・人口統計体系は小数 2 桁・取り込みの率は小数 1 桁に丸める)。差の 1 地域は浜松市天竜区 (22140) (2026-12-17)。",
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
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
