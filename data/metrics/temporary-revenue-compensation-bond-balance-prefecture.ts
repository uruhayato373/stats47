import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const temporaryRevenueCompensationBondBalancePrefecture: MetricConfig = {
  "key": "temporary-revenue-compensation-bond-balance-prefecture",
  "title": "臨時税収補てん債の残高",
  "subtitle": "都道府県財政",
  "description": "地方消費税の導入時の減収を補うために発行した臨時税収補てん債の年度末の残高。",
  "note": "都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173057",
    "cdTab": "100100",
    "cdCat01": "170",
    "cdCat03": "1800",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173057"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "臨時税収補てん債は1997年度だけ発行され、返済が進んで2017年度は半数近くの県が0になった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1997,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
