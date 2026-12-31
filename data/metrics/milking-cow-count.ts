import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const milkingCowCount: MetricConfig = {
  "key": "milking-cow-count",
  "title": "乳を搾っている牛の頭数",
  "description": "乳用牛のうち、調査の日に乳を搾っている搾乳牛の頭数。",
  "note": "毎年2月1日現在の値。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001883914",
    "cdCat02": "005",
    "areaTables": "dairy-cattle",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001883914"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1960,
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
