import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const seafoodProcessingHaccpShare: MetricConfig = {
  "key": "seafood-processing-haccp-share",
  "title": "衛生管理のHACCPを導入した水産加工場の割合",
  "description": "食品の衛生管理手法HACCPを導入している水産加工場の割合。",
  "note": "水産物を加工する工場が対象。2013年漁業センサス。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119059",
    "cdTab": "320",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "11"
      ],
      "denominatorCodes": [
        "11",
        "12"
      ]
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119059"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに2013年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
