import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const twoByFourDetachedHousingStarts: MetricConfig = {
  "key": "two-by-four-detached-housing-starts",
  "title": "ツーバイフォー一戸建て住宅の着工戸数",
  "description": "ツーバイフォー工法で着工した住宅のうち、一戸建ての戸数。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114606",
    "cdTab": "19",
    "cdCat01": "12",
    "cdCat02": "12",
    "cdCat03": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114606"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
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
        "unit": "戸/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
