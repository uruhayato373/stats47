import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const propertyWardSpendingBreakdownPropertyExpenseForestOtherMunicipal: MetricConfig = {
  "key": "property-ward-spending-breakdown-property-expense-forest-other-municipal",
  "title": "財産区の支出",
  "subtitle": "市町村の財産区の決算・財産費・山林・その他",
  "description": "地方財政状況調査の「財産区の決算状況」に載る市町村ごとの値で、原表の項目は「支出内訳・2.財産費・(1)山林・(3)その他」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003177900",
    "cdTab": "206900",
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
