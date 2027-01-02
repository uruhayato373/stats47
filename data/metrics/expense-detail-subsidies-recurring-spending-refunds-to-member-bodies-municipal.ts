import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const expenseDetailSubsidiesRecurringSpendingRefundsToMemberBodiesMunicipal: MetricConfig = {
  "key": "expense-detail-subsidies-recurring-spending-refunds-to-member-bodies-municipal",
  "title": "補助費等の加入団体への還付金",
  "subtitle": "市町村・経常的な支出",
  "description": "地方財政状況調査の「補助費等・維持補修費・公債費及び扶助費の内訳」に載る市町村ごとの値で、原表の項目は「(1)補助費等の状況・歳出決算額のうち経常的なもの・3.加入団体に対する還付金」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172950",
    "cdTab": "110900",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172950"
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
