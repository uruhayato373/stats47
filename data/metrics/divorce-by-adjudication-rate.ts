import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorceByAdjudicationRate: MetricConfig = {
  "key": "divorce-by-adjudication-rate",
  "title": "審判離婚の割合",
  "description": "離婚件数のうち、審判離婚の割合。",
  "note": "件数が少ない県では、数件の差で割合が動く。2014年の奈良県・鳥取県・高知県・鹿児島県と2015年の和歌山県・高知県は審判離婚がなく、値を載せていない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411876",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00130"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411876"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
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
  "isActive": true,
};
