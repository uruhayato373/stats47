import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kindergartenTeachersOnChildcareLeave: MetricConfig = {
  "key": "kindergarten-teachers-on-childcare-leave",
  "title": "育児休業中の幼稚園の教員の数",
  "description": "幼稚園（国公私立）の本務教員のうち、5月1日現在で育児休業を取っている人の数。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003203160",
    "cdCat03": "01400",
    "cdCat06": "00000",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "0000000210",
        "0000000300"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003203160"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003043194",
        "cdCat02": "01400",
        "cdCat01": "00000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "0000000210",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003043194"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003043972",
        "cdCat02": "01400",
        "cdCat01": "00000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "0000000210",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003043972"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003035213",
        "cdCat02": "01400",
        "cdCat01": "00000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "0000001000",
            "0000003000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003035213"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003109364",
        "cdCat04": "01400",
        "cdCat01": "00011",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "0000000210",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003109364"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011,
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003077729",
        "cdTab": "0000000280",
        "cdCat01": "00011",
        "cdCat04": "01400",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "0000000210",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003077729"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースの2017年度の県別の表は公立だけで、国公私立の合計が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2016
    ]
  },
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
