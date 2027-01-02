import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const expenseDetailPublicAssistancePublicAssistancePaymentsOtherMunicipal: MetricConfig = {
  "key": "expense-detail-public-assistance-public-assistance-payments-other-municipal",
  "title": "生活保護の扶助費",
  "subtitle": "市町村・その他",
  "description": "地方財政状況調査の「補助費等・維持補修費・公債費及び扶助費の内訳」に載る市町村ごとの値で、原表の項目は「(4)生活保護の状況・生活保護の扶助費の状況・5.その他」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172950",
    "cdTab": "113300",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172950"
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
