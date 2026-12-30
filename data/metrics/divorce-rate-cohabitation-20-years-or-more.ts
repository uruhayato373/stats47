import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorceRateCohabitation20YearsOrMore: MetricConfig = {
  "key": "divorce-rate-cohabitation-20-years-or-more",
  "title": "熟年離婚の割合",
  "description": "離婚件数のうち、同居期間が20年以上の離婚の割合。",
  "note": "分母は同居期間が分かる離婚件数 (不詳を除く)。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003412072",
    "cdCat01": "00100",
    "cdCat03": "00100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "00200",
        "00210",
        "00220",
        "00230"
      ],
      "denominatorCodes": [
        "00110",
        "00170",
        "00180",
        "00190",
        "00200",
        "00210",
        "00220",
        "00230"
      ]
    },
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412072"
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
