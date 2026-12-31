import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const diabetesPointedOutRateAtCheckup: MetricConfig = {
  "key": "diabetes-pointed-out-rate-at-checkup",
  "title": "健診で糖尿病を指摘された人の割合",
  "subtitle": "20歳以上",
  "description": "健康診断を受けた20歳以上の人のうち、糖尿病を指摘された人の割合。",
  "note": "2001年の大規模調査の値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003136714",
    "cdTab": "1160",
    "cdCat02": "010",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003136714"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "e-Stat のデータベースに2001年より後の糖尿病の指摘の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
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
