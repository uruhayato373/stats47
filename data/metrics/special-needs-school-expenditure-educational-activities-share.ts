import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNeedsSchoolExpenditureEducationalActivitiesShare: MetricConfig = {
  "key": "special-needs-school-expenditure-educational-activities-share",
  "title": "公立特別支援学校の費用に占める教育活動費の割合",
  "description": "公立特別支援学校の学校教育費のうち、授業や学校行事などの教育活動費の割合。",
  "note": "金額は調査の前の会計年度の支出。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363675",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "00001600"
      ],
      "denominatorCodes": [
        "00001100"
      ]
    },
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363675"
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
        "statsDataId": "0003363737",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00001600"
          ],
          "denominatorCodes": [
            "00001100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363737"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363797",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00001600"
          ],
          "denominatorCodes": [
            "00001100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363797"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107635",
        "cdCat01": "00000400",
        "cdTab": "00000500",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00001600"
          ],
          "denominatorCodes": [
            "00001100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107635"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003087859",
        "cdTab": "00000500",
        "cdCat01": "00000400",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00001600"
          ],
          "denominatorCodes": [
            "00001100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003087859"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131230",
        "cdCat01": "00000400",
        "cdTab": "00000500",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00001600"
          ],
          "denominatorCodes": [
            "00001100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131230"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102585",
        "cdCat01": "00000400",
        "cdTab": "00000500",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00001600"
          ],
          "denominatorCodes": [
            "00001100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102585"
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
