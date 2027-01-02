import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const roadExpenseExpenditureBreakdownRecurringExpenseRoadsAndBridgesMunicipal: MetricConfig = {
  "key": "road-expense-expenditure-breakdown-recurring-expense-roads-and-bridges-municipal",
  "title": "道路関係経費",
  "subtitle": "市町村・歳出内訳・経常的経費・道路橋りょう費",
  "description": "地方財政状況調査の「道路関係経費の状況」に載る市町村ごとの値で、原表の項目は「歳出内訳・経常的経費・2.道路橋りょう費」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172989",
    "cdTab": "100100",
    "cdCat01": "110",
    "cdCat03": "130",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172989"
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
