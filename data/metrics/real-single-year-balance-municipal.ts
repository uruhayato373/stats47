import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const realSingleYearBalanceMunicipal: MetricConfig = {
  "key": "real-single-year-balance-municipal",
  "title": "実質単年度収支",
  "subtitle": "市町村の決算収支・単年度収支に黒字要素を加え赤字要素を引いた額",
  "description": "地方財政状況調査の「決算収支の状況」に載る市町村ごとの値で、原表の項目は「実質単年度収支(J)=(F)+(G)+(H)-(I)」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172921",
    "cdTab": "100100",
    "cdCat01": "190",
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
