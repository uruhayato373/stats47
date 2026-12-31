import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medianCommuteTimeEmployerProvidedHousing: MetricConfig = {
  "key": "median-commute-time-employer-provided-housing",
  "title": "社宅・官舎に住む世帯の通勤時間の中央値",
  "description": "住宅・土地統計調査の給与住宅に住む雇用者の主世帯で、家計を主に支える人の通勤時間の中位数。",
  "note": "標本調査の推計値。家計を主に支える人が雇用者 (会社員など) の主世帯が対象。通勤時間は片道。中位数は、短い順に並べたとき真ん中に来る値。",
  "unit": "分",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021694",
    "cdCat01": "0",
    "cdCat02": "23",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021694"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
