import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const temporaryBorrowingPublicBusinessBorrowingLimitFinalBudgetMunicipal: MetricConfig = {
  "key": "temporary-borrowing-public-business-borrowing-limit-final-budget-municipal",
  "title": "一時借入金の借入れの最高額（予算で定めた額）",
  "subtitle": "市町村・公営企業を除く公営事業会計・当年度の最終予算",
  "description": "地方財政状況調査の「年度次別一時借入金の状況」に載る市町村ごとの値で、原表の項目は「公営企業を除く公営事業会計・予算で定めた一時借入金の借入れの最高額・当年度最終予算」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172964",
    "cdTab": "105200",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172964"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 2006,
    "to": 2018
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
