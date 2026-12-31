import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ownerFamilyWorkerShareLivingAmusement: MetricConfig = {
  "key": "owner-family-worker-share-living-amusement",
  "title": "生活関連サービス業・娯楽業で働く人に占める個人業主と家族従業者の割合",
  "description": "経済センサス‐活動調査で、生活関連サービス業・娯楽業の民営事業所の従業者のうち、個人業主と無給の家族従業者の割合。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003449719",
    "cdTab": "113-2021",
    "cdCat01": "N",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1",
        "2"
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
