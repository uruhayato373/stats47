import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gameFacilityWasteCostPerTon: MetricConfig = {
  "key": "game-facility-waste-cost-per-ton",
  "title": "ジビエ処理の廃棄物1t当たりの処理費",
  "description": "野生鳥獣の食肉処理施設が廃棄物1tを処理するのにかけた経費。",
  "note": "野生鳥獣の食肉処理施設の実績。施設の無い県や公表されない県は値を載せていない。",
  "unit": "万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001919693",
    "cdCat02": "005",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001919693"
  },
  "denominator": "none",
  "surveyId": "wildlife-resource-use-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
