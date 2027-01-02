import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const oldAgeHealthAccountRevenueTransfersFromOtherAccountsOthersMunicipal: MetricConfig = {
  "key": "old-age-health-account-revenue-transfers-from-other-accounts-others-municipal",
  "title": "老人保健医療事業会計のその他のもの",
  "subtitle": "市町村・歳入・他会計繰入金・その他のもの",
  "description": "地方財政状況調査の「老人保健医療事業会計決算の状況」に載る市町村ごとの値で、原表の項目は「歳入・4.他会計繰入金・（２）その他のもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173042",
    "cdTab": "139800",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173042"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2010
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
