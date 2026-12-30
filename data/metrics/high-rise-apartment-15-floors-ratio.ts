import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highRiseApartment15FloorsRatio: MetricConfig = {
  "key": "high-rise-apartment-15-floors-ratio",
  "title": "15階建て以上の共同住宅の割合",
  "description": "非木造の共同住宅の戸数のうち、15階建て以上の建物にある住宅の割合。",
  "note": "木造の共同住宅は分母に含まない。秋田県・奈良県・徳島県は、該当する住宅が無かったか数字が得られず、値が無い。標本調査の推計値で、該当する住宅が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021564",
    "cdCat01": "0",
    "cdCat03": "0",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021564"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
