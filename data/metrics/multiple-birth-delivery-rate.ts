import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const multipleBirthDeliveryRate: MetricConfig = {
  "key": "multiple-birth-delivery-rate",
  "title": "双子以上の分娩の割合",
  "description": "分娩件数のうち、複産 (双子・三つ子など) の分娩の割合。",
  "note": "子どもの人数ではなく分娩の件数で数えた割合。県による差は小さく、小数第1位までの値のため、同じ値の県が多い。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411625",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00120"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411625"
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
