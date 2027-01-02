import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthInsClinicExpenditureTransfersOutToBusinessAccountMunicipal: MetricConfig = {
  "key": "health-ins-clinic-expenditure-transfers-out-to-business-account-municipal",
  "title": "国民健康保険の直診勘定の事業勘定に対するもの",
  "subtitle": "市町村・歳出・繰出金・事業勘定に対するもの",
  "description": "地方財政状況調査の「国民健康保険事業会計（直診勘定）決算の状況」に載る市町村ごとの値で、原表の項目は「歳出・4.繰出金・(2)事業勘定に対するもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173041",
    "cdTab": "127500",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173041"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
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
