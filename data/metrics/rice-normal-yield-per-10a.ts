import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceNormalYieldPer10a: MetricConfig = {
  "key": "rice-normal-yield-per-10a",
  "title": "水稲の10a当たり平年収量",
  "description": "その年の天候が平年並みだったときに見込まれる、水稲の10a当たりの収量。",
  "note": "実際にとれた量ではなく、栽培の始まる前に決める平年並みの見込み。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001999241",
    "cdCat02": "1002",
    "areaTables": "crop-harvest-paddy-rice",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001999241"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1958,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
