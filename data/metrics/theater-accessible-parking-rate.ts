import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const theaterAccessibleParkingRate: MetricConfig = {
  "key": "theater-accessible-parking-rate",
  "title": "障害者用駐車場がある劇場・音楽堂の割合",
  "description": "劇場・音楽堂等のうち、障害者用駐車場がある施設の割合。",
  "note": "劇場・音楽堂等が対象。調査年の10月1日現在の状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348982",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "5150"
      ],
      "denominatorCodes": [
        "905"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348982"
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
    "colorScheme": "interpolatePurples",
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
