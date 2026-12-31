import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gardenEquippedDetachedHouseRate: MetricConfig = {
  "key": "garden-equipped-detached-house-rate",
  "title": "庭のある一戸建ての割合",
  "description": "一戸建て住宅のうち、庭がある住宅の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000080640",
    "cdCat01": "00700",
    "cdCat03": "000",
    "cdCat04": "000",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "009"
      ],
      "denominatorCodes": [
        "009",
        "014"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000080640"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "seriesEnd": {
    "lastYear": 1993,
    "reason": "e-Stat のデータベースに1993年より後の同じ区分の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1993,
    "to": 1993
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
