import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmWomenDecisionMakingShare: MetricConfig = {
  "key": "farm-women-decision-making-share",
  "title": "女性が経営方針の決定に関わる個人農業経営体の割合",
  "description": "個人経営体のうち、女性が経営主であるか、経営方針の決定に女性が参画しているものの割合。",
  "note": "個人経営体は、世帯で農業をする経営体（法人にしたものを除く）。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926070",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "002",
        "004",
        "006",
        "010"
      ],
      "denominatorCodes": [
        "001",
        "005",
        "006",
        "010"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926070"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
