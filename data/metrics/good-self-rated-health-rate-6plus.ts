import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const goodSelfRatedHealthRate6plus: MetricConfig = {
  "key": "good-self-rated-health-rate-6plus",
  "title": "自分の健康をよい・まあよいと感じる人の割合",
  "subtitle": "6歳以上",
  "description": "6歳以上のうち、現在の健康状態を「よい」「まあよい」と答えた人の割合。",
  "note": "3年に1度の大規模調査の値。入院している人は含まない。回答が不詳の人を含む総数に対する割合で、年齢の構成の違いはならしていない。人数は千人単位の推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041061",
    "cdCat02": "110",
    "cdTab": "3120",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120",
        "130"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041061"
  },
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169463",
        "cdTab": "3120",
        "cdCat02": "110",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120",
            "130"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169463"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136693",
        "cdTab": "1160",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136693"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003201649",
        "cdTab": "3120",
        "cdCat02": "110",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120",
            "130"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201649"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136294",
        "cdTab": "1160",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120",
            "130"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136294"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003137074",
        "cdTab": "1160",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003137074"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003442394",
        "cdTab": "3120",
        "cdCat02": "110",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120",
            "130"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003442394"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004052064",
        "cdCat01": "1",
        "cdTab": "3120",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "2",
            "3"
          ]
        },
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004052064"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003045669",
        "cdCat01": "1",
        "cdTab": "3120",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "2",
            "3"
          ]
        },
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003045669"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1998,
      2001,
      2004,
      2007,
      2010,
      2013,
      2016,
      2019,
      2022
    ]
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "comprehensive-living-conditions-survey",
  "isActive": true,
};
