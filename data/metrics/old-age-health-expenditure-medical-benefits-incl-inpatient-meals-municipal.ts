import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const oldAgeHealthExpenditureMedicalBenefitsInclInpatientMealsMunicipal: MetricConfig = {
  "key": "old-age-health-expenditure-medical-benefits-incl-inpatient-meals-municipal",
  "title": "老人保健医療事業会計の入院時食事療養費",
  "subtitle": "市町村・歳出・医療諸費・医療給付費・うち入院時食事療養費（内数）",
  "description": "地方財政状況調査の「老人保健医療事業会計決算の状況」に載る市町村ごとの値で、原表の項目は「歳出・2.医療諸費・（１）医療給付費・うち入院時食事療養費」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173042",
    "cdTab": "140900",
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
