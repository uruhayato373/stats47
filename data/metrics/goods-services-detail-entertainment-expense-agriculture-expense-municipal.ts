import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const goodsServicesDetailEntertainmentExpenseAgricultureExpenseMunicipal: MetricConfig = {
  "key": "goods-services-detail-entertainment-expense-agriculture-expense-municipal",
  "title": "物件費の交際費",
  "subtitle": "市町村・農林水産業費",
  "description": "地方財政状況調査の「物件費の内訳」に載る市町村ごとの値で、原表の項目は「3.交際費・農林水産業費」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172931",
    "cdTab": "100100",
    "cdCat01": "130",
    "cdCat03": "160",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172931"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 2004,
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
