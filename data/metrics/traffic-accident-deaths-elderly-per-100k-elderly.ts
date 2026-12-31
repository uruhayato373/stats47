import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const trafficAccidentDeathsElderlyPer100kElderly: MetricConfig = {
  "key": "traffic-accident-deaths-elderly-per-100k-elderly",
  "title": "高齢者10万人当たりの交通事故死者数",
  "description": "65歳以上の人口10万人当たりの、交通事故で亡くなった65歳以上の人の数。",
  "note": "事故から24時間以内に亡くなった人の数。分母は前の年の65歳以上の人口。",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003281572",
    "cdTab": "1560",
    "displayName": "交通事故統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003281572"
  },
  "denominator": "none",
  "surveyId": "traffic-accident-statistics",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2018
  },
  "yearFormat": "calendar",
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
