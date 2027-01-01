import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementTouristAcceptanceExchangeCount: MetricConfig = {
  "key": "rural-settlement-tourist-acceptance-exchange-count",
  "title": "観光客を受け入れる農業集落の数",
  "description": "農山村の地域資源を活かして観光客を受け入れている農業集落の数。",
  "note": "農業集落 (農家が協力して生活や生産をしてきた地域のまとまり) を単位にした調査の値。",
  "unit": "集落",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279524",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0080",
    "cdCat01": "110",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279524"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2005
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
