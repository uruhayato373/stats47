import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthInsuranceClinicAccountRevenueNationalDisbursementsOtherMunicipal: MetricConfig = {
  "key": "health-insurance-clinic-account-revenue-national-disbursements-other-municipal",
  "title": "国民健康保険の直診勘定の国庫支出金のその他",
  "subtitle": "市町村・歳入・国庫支出金・その他",
  "description": "地方財政状況調査の「国民健康保険事業会計（直診勘定）決算の状況」に載る市町村ごとの値で、原表の項目は「歳入・2.国庫支出金・(2)その他」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173041",
    "cdTab": "125900",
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
