import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandSaleToIntermediaryArea: MetricConfig = {
  "key": "farmland-sale-to-intermediary-area",
  "title": "農地バンクが買い入れた農地の面積",
  "description": "農業経営基盤強化促進法による農地中間管理機構が有償で取得した耕作地の面積。",
  "note": "農地中間管理機構(農地バンク)は都道府県ごとに置かれる。実績のない県は値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386440",
    "cdTab": "130",
    "cdCat01": "150",
    "cdCat02": "100",
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386440"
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
    "from": 2014,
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
