import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gameMeatSalesShareToRestaurant: MetricConfig = {
  "key": "game-meat-sales-share-to-restaurant",
  "title": "ジビエの食肉販売に占める外食や宿泊施設向けの割合",
  "description": "食肉処理施設が販売したジビエの食肉の量のうち、外食産業・宿泊施設向けの割合。",
  "note": "野生鳥獣の食肉処理施設の実績。施設の無い県や公表されない県は値を載せていない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324420",
    "cdCat01": "005",
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324420"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
