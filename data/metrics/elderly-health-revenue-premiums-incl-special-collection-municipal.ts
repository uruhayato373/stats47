import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyHealthRevenuePremiumsInclSpecialCollectionMunicipal: MetricConfig = {
  "key": "elderly-health-revenue-premiums-incl-special-collection-municipal",
  "title": "後期高齢者医療事業会計の特別徴収保険料",
  "subtitle": "市町村・歳入・後期高齢者医療保険料・うち特別徴収保険料（内数）",
  "description": "地方財政状況調査の「後期高齢者医療事業会計決算の状況（市町村）」に載る市町村ごとの値で、原表の項目は「歳入・1.後期高齢者医療保険料・うち特別徴収保険料」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173043",
    "cdTab": "163400",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173043"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 2008,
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
