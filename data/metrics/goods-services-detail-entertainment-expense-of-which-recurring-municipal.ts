import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const goodsServicesDetailEntertainmentExpenseOfWhichRecurringMunicipal: MetricConfig = {
  "key": "goods-services-detail-entertainment-expense-of-which-recurring-municipal",
  "title": "物件費の交際費",
  "subtitle": "市町村・経常的な支出",
  "description": "地方財政状況調査の「物件費の内訳」に載る市町村ごとの値で、原表の項目は「3.交際費・うち経常的なもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172931",
    "cdTab": "100100",
    "cdCat01": "130",
    "cdCat03": "220",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172931"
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
  "supplementalSources": [
    {
      "years": [
        1989,
        1990,
        1991,
        1992,
        1993,
        1994,
        1995,
        1996,
        1997,
        1998,
        1999,
        2000,
        2001,
        2002,
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003172950",
        "cdTab": "109565",
        "displayName": "地方財政状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003172950"
      },
      "reason": "物件費の内訳の表は2004年度から。1989〜2003年度は補助費等などの内訳の表の同じ項目"
    }
  ],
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
