import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishingPortBreakwaterLength: MetricConfig = {
  "key": "fishing-port-breakwater-length",
  "title": "漁港の防波堤の長さ",
  "description": "漁港にある防波堤の長さの合計。",
  "note": "漁港が対象の古い調査。",
  "unit": "m",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003262292",
    "cdTab": "480",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003262292"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
