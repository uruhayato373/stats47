import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishMarketSeawaterSterilizerShare: MetricConfig = {
  "key": "fish-market-seawater-sterilizer-share",
  "title": "海水の殺菌装置がある魚市場の割合",
  "description": "品質・衛生管理のための海水殺菌装置を備えた魚市場の割合。",
  "note": "卸売市場などの魚市場を対象とする。分母は衛生管理機器がある市場と無い市場の合計。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002146419",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002"
      ],
      "denominatorCodes": [
        "1001",
        "1007"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002146419"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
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
