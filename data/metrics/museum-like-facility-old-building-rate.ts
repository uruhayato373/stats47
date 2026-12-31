import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const museumLikeFacilityOldBuildingRate: MetricConfig = {
  "key": "museum-like-facility-old-building-rate",
  "title": "築40年以上の博物館類似施設の割合",
  "description": "博物館類似施設のうち、昭和50年（1975年）以前に建てられた施設の割合。",
  "note": "博物館類似施設が対象。2015年10月1日時点で、昭和50年（1975年）以前に建てられた施設を築40年以上とした。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348824",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "080",
        "100",
        "110",
        "120"
      ],
      "denominatorCodes": [
        "020"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348824"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2015
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
