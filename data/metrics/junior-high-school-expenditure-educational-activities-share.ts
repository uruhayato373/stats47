import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolExpenditureEducationalActivitiesShare: MetricConfig = {
  "key": "junior-high-school-expenditure-educational-activities-share",
  "title": "公立中学校の費用に占める教育活動費の割合",
  "description": "公立中学校の学校教育費のうち、授業や学校行事などの教育活動費の割合。",
  "note": "金額は調査の前の会計年度の支出。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363671",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "00003400"
      ],
      "denominatorCodes": [
        "00002300"
      ]
    },
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363671"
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
        "statsDataId": "0003363734",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00003400"
          ],
          "denominatorCodes": [
            "00002300"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363734"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363795",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00003400"
          ],
          "denominatorCodes": [
            "00002300"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003087828",
        "cdTab": "00000500",
        "cdCat01": "00000300",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00003400"
          ],
          "denominatorCodes": [
            "00002300"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003087828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107615",
        "cdTab": "00000500",
        "cdCat01": "00000300",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00003400"
          ],
          "denominatorCodes": [
            "00002300"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107615"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102569",
        "cdTab": "00000500",
        "cdCat01": "00000300",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00003400"
          ],
          "denominatorCodes": [
            "00002300"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102569"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131114",
        "cdTab": "00000500",
        "cdCat01": "00000300",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00003400"
          ],
          "denominatorCodes": [
            "00002300"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131114"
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
