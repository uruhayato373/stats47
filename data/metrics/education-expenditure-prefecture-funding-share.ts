import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const educationExpenditurePrefectureFundingShare: MetricConfig = {
  "key": "education-expenditure-prefecture-funding-share",
  "title": "地方の教育費に占める都道府県の負担の割合",
  "description": "地方教育費の総額のうち、都道府県支出金でまかなった割合。",
  "note": "金額は調査の前の会計年度の支出。都道府県と市町村の学校教育・社会教育・教育行政の費用の合計が分母。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363652",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00000400"
      ],
      "denominatorCodes": [
        "00000100"
      ]
    },
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363652"
  },
  "denominator": "none",
  "surveyId": "local-education-expense-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363716",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00000400"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363716"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363778",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00000400"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363778"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003130750",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000400"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130750"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107554",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000400"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107554"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102503",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000400"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102503"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086990",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000400"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086990"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
