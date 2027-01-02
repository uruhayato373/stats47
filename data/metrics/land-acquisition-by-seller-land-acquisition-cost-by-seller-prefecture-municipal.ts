import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landAcquisitionBySellerLandAcquisitionCostBySellerPrefectureMunicipal: MetricConfig = {
  "key": "land-acquisition-by-seller-land-acquisition-cost-by-seller-prefecture-municipal",
  "title": "用地取得費の決算額",
  "subtitle": "市町村の普通会計による取得・取得先が都道府県等",
  "description": "地方財政状況調査の「投資的経費の状況　その２　用地取得費の状況　(4) 取得先別内訳」に載る市町村ごとの値で、原表の項目は「用地取得費決算額・(A)の取得先別内訳・都道府県等」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172896",
    "cdTab": "103600",
    "cdCat01": "140",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172896"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1994,
    "to": 2009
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
