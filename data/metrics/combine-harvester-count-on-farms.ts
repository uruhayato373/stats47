import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const combineHarvesterCountOnFarms: MetricConfig = {
  "key": "combine-harvester-count-on-farms",
  "title": "コンバインの台数",
  "subtitle": "農業経営体の所有",
  "description": "農業経営体が持っている稲や麦の刈り取りと脱穀をするコンバインの台数。",
  "note": "農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "台",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168829",
    "cdCat01": "006",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168829"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2010,
      2015
    ]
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
