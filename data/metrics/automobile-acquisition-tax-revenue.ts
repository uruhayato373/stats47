import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const automobileAcquisitionTaxRevenue: MetricConfig = {
  "key": "automobile-acquisition-tax-revenue",
  "title": "自動車取得税の収入額",
  "subtitle": "都道府県財政",
  "description": "都道府県の決算で、自動車の取得にかかった自動車取得税の年間の収入済額。",
  "note": "2008年度までは使い道が道路に限られる目的税、2009年度からは普通税。都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173108",
    "cdTab": "100100",
    "cdCat01": "180",
    "cdCat03": "310",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173108"
  },
  "denominator": "none",
  "surveyId": "local-finance",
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
        2003,
        2004,
        2005,
        2006,
        2007,
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003173108",
        "cdTab": "100100",
        "cdCat01": "180",
        "cdCat03": "400",
        "displayName": "地方財政状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003173108"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 2017
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
