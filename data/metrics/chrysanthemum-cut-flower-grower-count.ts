import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const chrysanthemumCutFlowerGrowerCount: MetricConfig = {
  "key": "chrysanthemum-cut-flower-grower-count",
  "title": "きく(切り花)を栽培する農家の数",
  "description": "切り花用のきくを栽培する農家の数。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896096",
    "cdCat02": "001",
    "cdCat03": "001",
    "cdCat04": "002",
    "areaTables": "cut-flowers",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896096"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1979,
    "reason": "e-Stat の県ごとの累年の表に、1979年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1976,
    "to": 1979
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
