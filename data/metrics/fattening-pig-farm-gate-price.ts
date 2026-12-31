import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fatteningPigFarmGatePrice: MetricConfig = {
  "key": "fattening-pig-farm-gate-price",
  "title": "肉豚（生体）の農家の販売価格",
  "description": "農家が肉豚（生体）を売って受け取った10kg当たりの価格の年平均。",
  "note": "10kg当たり（肥育豚の生体）。農業物価統計調査が調べた販売価格で、店頭の小売価格ではない。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225161",
    "cdTab": "120",
    "cdCat01": "220",
    "displayName": "農業物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225161"
  },
  "denominator": "none",
  "surveyId": "agricultural-price-statistics",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat のデータベースにある都道府県別の農産物販売価格の表は2006年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2006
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
