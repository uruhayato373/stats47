import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralAreaAllotmentGardenCount: MetricConfig = {
  "key": "rural-area-allotment-garden-count",
  "title": "市民農園の数",
  "description": "地域の資源を活用して設けられた市民農園の数。",
  "note": "農業集落を単位に調べた施設の数。",
  "unit": "か所",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279525",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0350",
    "cdCat01": "120",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279525"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2005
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
