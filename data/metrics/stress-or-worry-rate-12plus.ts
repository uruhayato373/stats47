import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const stressOrWorryRate12plus: MetricConfig = {
  "key": "stress-or-worry-rate-12plus",
  "title": "悩みやストレスがある人の割合",
  "subtitle": "12歳以上",
  "description": "12歳以上のうち、日常生活で悩みやストレスがあると答えた人の割合。",
  "note": "3年に1度の大規模調査の値。入院している人は含まない。回答が不詳の人を含む総数に対する割合で、年齢の構成の違いはならしていない。人数は千人単位の推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041066",
    "cdCat01": "110",
    "cdCat03": "110",
    "cdCat04": "1",
    "cdTab": "3130",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041066"
  },
  "supplementalSources": [
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003137180",
        "cdTab": "1160",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003137180"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003201721",
        "cdTab": "3130",
        "cdCat01": "110",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201721"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136733",
        "cdTab": "1160",
        "cdCat02": "010",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136733"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136295",
        "cdTab": "1160",
        "cdCat02": "010",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136295"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169430",
        "cdTab": "3130",
        "cdCat01": "110",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169430"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003442399",
        "cdTab": "3130",
        "cdCat01": "110",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003442399"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003045673",
        "cdCat03": "1",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003045673"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004052097",
        "cdCat03": "1",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004052097"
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
