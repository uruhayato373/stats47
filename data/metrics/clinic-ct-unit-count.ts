import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicCtUnitCount: MetricConfig = {
  "key": "clinic-ct-unit-count",
  "title": "診療所のCTの台数",
  "description": "一般診療所が持つCTの台数。",
  "note": "一般診療所の所在地で数える。3年に1度の詳しい調査（2020年）の値。",
  "unit": "台",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002125",
    "cdTab": "9",
    "cdCat03": "1",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "52",
        "55",
        "58",
        "61",
        "36"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002125"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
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
        "unit": "台/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
