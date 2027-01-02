import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const careServiceExpenditureToOtherAcctsToInsuranceAccountMunicipal: MetricConfig = {
  "key": "care-service-expenditure-to-other-accts-to-insurance-account-municipal",
  "title": "介護サービス事業勘定の保険事業勘定に対するもの",
  "subtitle": "市町村・歳出・他会計繰出金・保険事業勘定に対するもの",
  "description": "地方財政状況調査の「介護保険事業会計（介護サービス事業勘定）決算の状況」に載る市町村ごとの値で、原表の項目は「歳出・6.他会計繰出金・(2)保険事業勘定に対するもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173064",
    "cdTab": "161100",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173064"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 2000,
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
