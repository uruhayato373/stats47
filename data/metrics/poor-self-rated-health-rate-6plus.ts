import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const poorSelfRatedHealthRate6plus: MetricConfig = {
  "key": "poor-self-rated-health-rate-6plus",
  "title": "健康状態がよくないと感じている人の割合",
  "subtitle": "6歳以上",
  "description": "6歳以上のうち、自分の健康状態を「あまりよくない」「よくない」と感じている人の割合。",
  "note": "2022年の大規模調査の値。入院している人は含まない。抽出調査で、人数は千人単位の推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041061",
    "cdTab": "3120",
    "cdCat02": "110",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "150",
        "160"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041061"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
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
            "150",
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003442394"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
            "150",
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201649"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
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
            "150",
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169463"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2016,
      2019,
      2022
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
