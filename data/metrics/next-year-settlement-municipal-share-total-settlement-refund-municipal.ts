import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nextYearSettlementMunicipalShareTotalSettlementRefundMunicipal: MetricConfig = {
  "key": "next-year-settlement-municipal-share-total-settlement-refund-municipal",
  "title": "翌年度の負担金等の精算予定額",
  "subtitle": "市町村・清算還付額・市町村(普通会計)負担分・医療費と事務費",
  "description": "地方財政状況調査の「翌年度負担金等精算予定額の内訳」に載る市町村ごとの値で、原表の項目は「市町村(普通会計)負担分・計・清算還付額」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173062",
    "cdTab": "100100",
    "cdCat01": "140",
    "cdCat03": "100",
    "cdCat04": "110",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173062"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2005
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
