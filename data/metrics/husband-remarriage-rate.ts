import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const husbandRemarriageRate: MetricConfig = {
  "key": "husband-remarriage-rate",
  "title": "再婚の夫の割合",
  "description": "結婚した夫のうち、再婚だった人の割合。",
  "note": "その年に結婚生活に入り届け出た人が対象。日本における日本人の婚姻届を、夫の住所がある都道府県で数える。再婚は死別と離別の両方を含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003413966",
    "cdCat01": "00100",
    "cdCat02": "00100",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "00120"
      ],
      "denominatorCodes": [
        "00110",
        "00120"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003413966"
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
  "isActive": true
};
