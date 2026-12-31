import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gameFacilityCapacity: MetricConfig = {
  "key": "game-facility-capacity",
  "title": "ジビエ処理施設の年間処理能力",
  "description": "野生鳥獣の食肉処理施設が1年間に処理できる頭数・羽数の合計。",
  "note": "野生鳥獣の食肉処理施設の実績。施設の無い県や公表されない県は値を載せていない。",
  "unit": "頭・羽",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324434",
    "cdCat01": "001",
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324434"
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
