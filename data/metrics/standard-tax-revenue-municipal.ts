import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const standardTaxRevenueMunicipal: MetricConfig = {
  "key": "standard-tax-revenue-municipal",
  "title": "標準税収入額等",
  "subtitle": "市町村・普通交付税の算定に使う額",
  "description": "地方財政状況調査の「団体の概況」に載る市町村ごとの値で、原表の項目は「標準税収入額等」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172920",
    "cdTab": "100400",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172920"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1987,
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
        1987,
        1988,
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
        2003,
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003172963",
        "cdTab": "114300",
        "displayName": "地方財政状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003172963"
      },
      "reason": "団体の概況の表は2005年度から。1987〜2004年度は公債費比率等の状況の表の同じ項目 (2005〜2009年度は全市町村で値が一致する)"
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
