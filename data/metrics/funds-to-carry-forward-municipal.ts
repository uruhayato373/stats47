import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fundsToCarryForwardMunicipal: MetricConfig = {
  "key": "funds-to-carry-forward-municipal",
  "title": "翌年度に繰り越すべき財源",
  "subtitle": "市町村の決算収支・歳入歳出差引額のうち翌年度の事業に充てる分",
  "description": "地方財政状況調査の「決算収支の状況」に載る市町村ごとの値で、原表の項目は「翌年度に繰り越すべき財源(D)」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172921",
    "cdTab": "100100",
    "cdCat01": "130",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172921"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1988,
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
