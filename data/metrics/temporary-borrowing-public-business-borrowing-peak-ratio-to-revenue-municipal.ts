import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const temporaryBorrowingPublicBusinessBorrowingPeakRatioToRevenueMunicipal: MetricConfig = {
  "key": "temporary-borrowing-public-business-borrowing-peak-ratio-to-revenue-municipal",
  "title": "一時借入金の残高のピークの歳入合計に対する割合",
  "subtitle": "市町村・公営企業を除く公営事業会計",
  "description": "地方財政状況調査の「年度次別一時借入金の状況」に載る市町村ごとの値で、原表の項目は「公営企業を除く公営事業会計・借入金残高のピーク・歳入合計に占める割合」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172964",
    "cdTab": "105700",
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
