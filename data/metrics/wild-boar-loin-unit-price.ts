import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wildBoarLoinUnitPrice: MetricConfig = {
  "key": "wild-boar-loin-unit-price",
  "title": "イノシシのロース肉の販売単価",
  "description": "食肉処理施設が卸売・小売向けに販売したイノシシのロース肉の1kg当たりの価格。",
  "note": "野生鳥獣の食肉処理施設の実績。施設の無い県や公表されない県は値を載せていない。",
  "unit": "円/kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324412",
    "cdCat01": "005",
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324412"
  },
  "denominator": "none",
  "surveyId": "wildlife-resource-use-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の同じ項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2017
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
