import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fixedTermTemporaryWorkerShareOtherServices: MetricConfig = {
  "key": "fixed-term-temporary-worker-share-other-services",
  "title": "廃棄物処理・警備・人材派遣などのサービス業で働く人に占める有期雇用・臨時雇用の割合",
  "description": "経済センサス‐活動調査で、サービス業（他に分類されないもの）の民営事業所の従業者のうち、期間を定めて雇われる常用雇用者と臨時雇用者の割合。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003449719",
    "cdTab": "113-2021",
    "cdCat01": "R",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "42",
        "5"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003449719"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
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
  "isActive": true
};
