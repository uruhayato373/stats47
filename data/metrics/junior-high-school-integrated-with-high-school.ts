import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolIntegratedWithHighSchool: MetricConfig = {
  "key": "junior-high-school-integrated-with-high-school",
  "title": "中高一貫教育を行う中学校の数",
  "description": "高等学校と一貫した教育をする併設型と連携型の中学校（国公私立）の数。",
  "note": "一つの学校で6年間学ぶ中等教育学校は含まない。",
  "unit": "校",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003180480",
    "cdCat02": "0000010",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "001",
        "005"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003180480"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141956",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "005"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141956"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103892",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "005"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103892"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065517",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "005"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065517"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046191",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "005"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046191"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058583",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "005"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058583"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065517",
        "cdTab": "0000000050",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "005"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065517"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015864",
        "cdCat02": "0000000000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "0000001000",
            "0000002000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015864"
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
  "years": {"years": [2006, 2007, 2008, 2011, 2012, 2013, 2014, 2015, 2016]},
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
        "unit": "校/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
