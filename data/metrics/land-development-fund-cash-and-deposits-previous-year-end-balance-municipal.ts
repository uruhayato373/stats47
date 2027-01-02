import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landDevelopmentFundCashAndDepositsPreviousYearEndBalanceMunicipal: MetricConfig = {
  "key": "land-development-fund-cash-and-deposits-previous-year-end-balance-municipal",
  "title": "土地開発基金の現金・預金",
  "subtitle": "市町村・前年度末現在高",
  "description": "地方財政状況調査の「土地開発基金の状況」に載る市町村ごとの値で、原表の項目は「現金・預金・前年度末現在高」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172987",
    "cdTab": "203400",
    "cdCat03": "100",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172987"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2002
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
