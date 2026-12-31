import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighStudentsSmartphone3hPlusRate: MetricConfig = {
  "key": "junior-high-students-smartphone-3h-plus-rate",
  "title": "スマホ・パソコンを1日3時間以上使う中学生の割合",
  "description": "中学生のうち、学業以外でスマートフォンやパソコンなどを1日に3時間以上使った人の割合（週全体の平均）。",
  "note": "使用時間は学業・仕事以外の目的のもの。県ごとの標本は小さく誤差が大きい。2021年調査。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457318",
    "cdTab": "202101A02",
    "cdCat01": "1",
    "cdCat02": "0",
    "cdCat03": "2",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "23",
        "24",
        "25"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457318"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
