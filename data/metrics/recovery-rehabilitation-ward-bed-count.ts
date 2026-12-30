import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const recoveryRehabilitationWardBedCount: MetricConfig = {
  "key": "recovery-rehabilitation-ward-bed-count",
  "title": "回復期リハビリ病棟の病床数",
  "description": "病院の回復期リハビリテーション病棟の病床数。一般病床と療養病床にある分を合わせた数。",
  "note": "2023年10月1日現在。病院の所在地で数える。",
  "unit": "床",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024839",
    "cdTab": "68",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "4",
        "6"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024839"
  },
  "surveyId": "medical-facility-survey",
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "床/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
