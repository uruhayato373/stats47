import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandPromotionActGratuitousTransferArea: MetricConfig = {
  "key": "farmland-promotion-act-gratuitous-transfer-area",
  "title": "市町村の計画で無償譲渡された農地の面積",
  "description": "農業経営基盤強化促進法による無償で所有権が移った耕作地の面積。",
  "note": "農地法の許可による分と農地中間管理事業法による分は含まない。実績のない県は値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386433",
    "cdTab": "110",
    "cdCat01": "100",
    "cdCat02": "130",
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386433"
  },
  "denominator": "none",
  "surveyId": "farmland-transfer-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
  },
  "yearFormat": "calendar",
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
