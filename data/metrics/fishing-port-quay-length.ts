import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishingPortQuayLength: MetricConfig = {
  "key": "fishing-port-quay-length",
  "title": "漁港の岸壁の長さ",
  "description": "漁港の岸壁と物揚げ場（船をつけて荷を揚げる場所）の長さの合計。",
  "note": "漁港が対象の古い調査。",
  "unit": "m",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003262293",
    "cdTab": "490",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003262293"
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
