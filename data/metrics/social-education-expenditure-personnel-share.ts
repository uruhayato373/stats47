import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const socialEducationExpenditurePersonnelShare: MetricConfig = {
  "key": "social-education-expenditure-personnel-share",
  "title": "社会教育費に占める人件費の割合",
  "description": "社会教育費（都道府県と市町村の合計）のうち、人件費の割合。",
  "note": "金額は調査の前の会計年度の支出。施設の建設があった年は低くなる。指定管理者への委託が多いと低くなる。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363682",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "00000300"
      ],
      "denominatorCodes": [
        "00000100"
      ]
    },
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363682"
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
        "statsDataId": "0003363744",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00000300"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363744"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363804",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00000300"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363804"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003087892",
        "cdCat01": "00000100",
        "cdTab": "00001200",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000300"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003087892"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107649",
        "cdCat01": "00000100",
        "cdTab": "00001200",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000300"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107649"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102515",
        "cdCat01": "00000100",
        "cdTab": "00001200",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000300"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102515"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131354",
        "cdCat01": "00000100",
        "cdTab": "00001200",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00000300"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131354"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
