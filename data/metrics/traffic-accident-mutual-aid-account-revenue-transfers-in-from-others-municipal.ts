import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const trafficAccidentMutualAidAccountRevenueTransfersInFromOthersMunicipal: MetricConfig = {
  "key": "traffic-accident-mutual-aid-account-revenue-transfers-in-from-others-municipal",
  "title": "交通災害共済事業会計のその他からのもの",
  "subtitle": "市町村・歳入・繰入金・その他からのもの",
  "description": "地方財政状況調査の「交通災害共済事業会計決算の状況（直営分のみ）」に載る市町村ごとの値で、原表の項目は「歳入・5.繰入金・(2)その他からのもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173045",
    "cdTab": "144600",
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
