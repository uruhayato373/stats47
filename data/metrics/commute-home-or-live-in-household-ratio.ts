import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commuteHomeOrLiveInHouseholdRatio: MetricConfig = {
  "key": "commute-home-or-live-in-household-ratio",
  "title": "自宅や住み込みで働く雇用者世帯の割合",
  "description": "住宅・土地統計調査の雇用者の主世帯のうち、家計を主に支える人の通勤時間の区分が「自宅・住み込み」の世帯の割合。",
  "note": "標本調査の推計値。家計を主に支える人が雇用者 (会社員など) の主世帯が対象。通勤時間は片道。分母は通勤時間が分からない世帯も含む。",
  "unit": "％",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021722",
    "cdCat01": "0",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021722"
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
