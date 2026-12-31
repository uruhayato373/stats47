import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const udoPlantedArea: MetricConfig = {
  "key": "udo-planted-area",
  "title": "うどの作付面積",
  "description": "地域特産野菜生産状況調査で、うどを作った面積。",
  "note": "主な野菜を調べる作物統計調査とは別の、2年ごとの調査の値。畑の栽培と伏せ込みの栽培を合わせた面積。",
  "unit": "m²",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004013660",
    "cdCat02": "1004",
    "cdCat03": "1006",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "地域特産野菜生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004013660"
  },
  "denominator": "none",
  "surveyId": "regional-vegetable-production-survey",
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
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
