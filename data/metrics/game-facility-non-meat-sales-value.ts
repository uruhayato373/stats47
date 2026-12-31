import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gameFacilityNonMeatSalesValue: MetricConfig = {
  "key": "game-facility-non-meat-sales-value",
  "title": "ジビエの食肉以外の販売金額",
  "description": "食肉処理施設が1年間に得たペットフード・皮革・鹿角製品など食肉以外の販売金額。",
  "note": "野生鳥獣の食肉処理施設の実績。施設の無い県や公表されない県は値を載せていない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001879293",
    "cdCat02": "007",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001879293"
  },
  "denominator": "none",
  "surveyId": "wildlife-resource-use-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2019
  },
  "yearFormat": "fiscal",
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
