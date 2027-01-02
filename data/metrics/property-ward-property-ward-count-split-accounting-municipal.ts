import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const propertyWardPropertyWardCountSplitAccountingMunicipal: MetricConfig = {
  "key": "property-ward-property-ward-count-split-accounting-municipal",
  "title": "財産区の数",
  "subtitle": "市町村・一部を市町村の会計で経理し一部を財産区の会計で経理",
  "description": "地方財政状況調査の「財産区の決算状況」に載る市町村ごとの値で、原表の項目は「財産区数（団体）・一部を市町村の会計で経理し一部を財産区独自の会計で経理しているもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "団体",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003177900",
    "cdTab": "204300",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003177900"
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
