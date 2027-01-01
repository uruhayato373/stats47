import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const feedCropContractWorkArea: MetricConfig = {
  "key": "feed-crop-contract-work-area",
  "title": "飼料作物づくりの作業を請け負った面積",
  "description": "農業経営体が他の農家から飼料作物づくりの作業を請け負った面積。",
  "note": "農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003278798",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0050",
    "cdCat01": "160",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003278798"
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
