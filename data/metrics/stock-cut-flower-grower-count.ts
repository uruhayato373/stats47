import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const stockCutFlowerGrowerCount: MetricConfig = {
  "key": "stock-cut-flower-grower-count",
  "title": "ストック(切り花)を栽培する農家の数",
  "description": "切り花用のストックを栽培する農家の数。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896096",
    "cdCat02": "001",
    "cdCat03": "001",
    "cdCat04": "008",
    "areaTables": "cut-flowers",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896096"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1997,
    "reason": "e-Stat の県ごとの累年の表に、1997年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1977,
      1978,
      1979,
      1990,
      1991,
      1992,
      1993,
      1994,
      1995,
      1997
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
