import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandSaleToQualifiedCorporationArea: MetricConfig = {
  "key": "farmland-sale-to-qualified-corporation-area",
  "title": "農地を持てる農業法人が市町村の計画で買った農地の面積",
  "description": "農業経営基盤強化促進法による農地所有適格法人が有償で所有権を取得した耕作地の面積。",
  "note": "農地法の許可による分と農地中間管理事業法による分は含まない。実績のない県は値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386440",
    "cdTab": "130",
    "cdCat01": "140",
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
