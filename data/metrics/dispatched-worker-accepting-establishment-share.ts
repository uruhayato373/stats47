import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dispatchedWorkerAcceptingEstablishmentShare: MetricConfig = {
  "key": "dispatched-worker-accepting-establishment-share",
  "title": "派遣社員を受け入れている事業所の割合",
  "description": "民営事業所のうち、ほかの会社から派遣された人が働いている事業所の割合。",
  "note": "出向者の受け入れは含まない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003112989",
    "cdCat02": "010",
    "cdCat03": "000",
    "cdCat04": "000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "008"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003112989"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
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
