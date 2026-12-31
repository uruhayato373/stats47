import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const multiLayerManagedForestArea: MetricConfig = {
  "key": "multi-layer-managed-forest-area",
  "title": "高さの違う木を育てる育成複層林の面積",
  "description": "樹齢や高さの違う木が混じるように人が手を入れて育てる育成複層林の面積。",
  "note": "2005年の市区町村への調査の値。森林計画の対象の現況森林面積。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279493",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0050",
    "cdCat01": "120",
    "cdCat02": "100",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279493"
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
