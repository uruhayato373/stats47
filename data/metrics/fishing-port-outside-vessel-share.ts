import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishingPortOutsideVesselShare: MetricConfig = {
  "key": "fishing-port-outside-vessel-share",
  "title": "漁港を利用する漁船のうちよその地域の船の割合",
  "description": "漁港を利用した漁船のうち、地元以外の漁船が占める割合。",
  "note": "漁港が対象の古い調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003262295",
    "cdTab": "210",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003262295"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "e-Stat のデータベースに2003年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2003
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
