import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const remarriedHusbandFirstMarriageWifeCount: MetricConfig = {
  "key": "remarried-husband-first-marriage-wife-count",
  "title": "夫が再婚で妻が初婚の結婚件数",
  "description": "夫が再婚 (死別・離別)、妻が初婚である婚姻の件数。",
  "unit": "組",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411855",
    "cdCat01": "00110",
    "cdCat02": "00120",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411855"
  },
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
        "unit": "組/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
