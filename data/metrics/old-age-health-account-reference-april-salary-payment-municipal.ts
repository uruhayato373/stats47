import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const oldAgeHealthAccountReferenceAprilSalaryPaymentMunicipal: MetricConfig = {
  "key": "old-age-health-account-reference-april-salary-payment-municipal",
  "title": "老人保健医療事業会計の4月分給料支給額",
  "subtitle": "市町村・参考・の4月分給料支給額",
  "description": "地方財政状況調査の「老人保健医療事業会計決算の状況」に載る市町村ごとの値で、原表の項目は「参考・(L)の4月分給料支給額」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173042",
    "cdTab": "143700",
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
