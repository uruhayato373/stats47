import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonPlannedMarketedRiceFarmGatePrice: MetricConfig = {
  "key": "non-planned-marketed-rice-farm-gate-price",
  "title": "計画外流通米（玄米）の農家の販売価格",
  "description": "農家が計画外流通米（国の流通計画の外で、農家が直接売るなどした米。玄米）を売って受け取った60kg当たりの価格の年平均。",
  "note": "60kg当たり（うるち玄米・1等程度）。農業物価統計調査が調べた販売価格で、店頭の小売価格ではない。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225292",
    "cdTab": "120",
    "cdCat01": "220",
    "displayName": "農業物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225292"
  },
  "denominator": "none",
  "surveyId": "agricultural-price-statistics",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "米の流通制度が2004年に変わり、計画外流通米という区分の表は2003年が最後"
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
