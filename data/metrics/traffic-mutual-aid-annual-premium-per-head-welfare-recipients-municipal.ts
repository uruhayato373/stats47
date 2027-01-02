import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const trafficMutualAidAnnualPremiumPerHeadWelfareRecipientsMunicipal: MetricConfig = {
  "key": "traffic-mutual-aid-annual-premium-per-head-welfare-recipients-municipal",
  "title": "交通災害共済事業会計の生活保護法適用者",
  "subtitle": "市町村・参考・共済掛金額の状況（一人当たり年額）・生活保護法適用者",
  "description": "地方財政状況調査の「交通災害共済事業会計決算の状況（直営分のみ）」に載る市町村ごとの値で、原表の項目は「参考・共済掛金額の状況（一人当たり年額）・生活保護法適用者」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173045",
    "cdTab": "149900",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173045"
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
