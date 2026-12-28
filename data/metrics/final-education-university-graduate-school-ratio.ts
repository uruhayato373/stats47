import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const finalEducationUniversityGraduateSchoolRatio: MetricConfig = {
  "key": "final-education-university-graduate-school-ratio",
  "title": "最終学歴が大学・大学院卒の者の割合",
  "description": "最終学歴人口の卒業者総数に占める、最終学歴が大学または大学院である人の割合です。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010205",
    "cdCat01": "#E09504",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  // 社会・人口統計体系の市区町村の割合の表には最終学歴の割合が無いので、都道府県の #E09504 と同じ分子・分母（大学・大学院卒 ÷ 卒業者総数）を同じ基礎データから割る
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020205",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": ["E9106"],
      "denominatorCodes": ["E9101"],
    },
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
      1990,
      2000,
      2010,
      2020,
    ],
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "subtitle": "卒業者総数に占める割合"
};
