import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const speedSprayerCountOnFarms: MetricConfig = {
  "key": "speed-sprayer-count-on-farms",
  "title": "果樹園の薬剤散布車の台数",
  "subtitle": "農業経営体の所有",
  "description": "農業経営体が持っている果樹園の薬剤散布車 (スピードスプレイヤー)の台数。",
  "note": "農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "台",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003278802",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0130",
    "cdCat01": "160",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003278802"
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
