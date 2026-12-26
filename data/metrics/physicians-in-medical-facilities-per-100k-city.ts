import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の人口10万人当たり医師数 (GROWTH-MUNI C1 2026-12-26)。都道府県版は physicians-in-medical-facilities-per-100k */
export const physiciansInMedicalFacilitiesPer100kCity: MetricConfig = {
  "key": "physicians-in-medical-facilities-per-100k-city",
  "title": "医師数",
  "subtitle": "医療施設従事者・人口10万人当たり",
  "denominator": { "kind": "population", "per": 100000 },
  "description": "市区町村にある医療施設（病院・診療所）で働く医師の数を、住民基本台帳の人口10万人当たりで表した値。",
  "note": "医師の数は住んでいる場所ではなく働く場所で数える。大きな病院や大学病院のある自治体で高く、住民が通える範囲の医師の多さとは異なる。人口は同じ年度の1月1日（翌年1月）の値。算出：stats47。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {
      "source": {
        "name": "総務省統計局「社会・人口統計体系」市区町村データ",
        "url": "https://www.stat.go.jp/data/ssds/index.htm",
      },
      "dependencies": ["physicians-in-medical-facilities (I6100)", "resident-registry-population-total (A2301)"],
    },
    "displayName": "社会・人口統計体系（医師・歯科医師・薬剤師統計・住民基本台帳人口）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": { "years": [2012, 2014, 2016, 2018, 2020, 2022] },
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
    "numeratorKey": "physicians-in-medical-facilities",
    "denominatorKey": "resident-registry-population-total",
    "scaleFactor": 100000,
    "description": "医療施設に従事する医師数を、同じ年度の1月1日の住民基本台帳人口で割って100,000を掛ける。",
  },
  "isActive": true,
};
