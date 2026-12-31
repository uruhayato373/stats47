import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const worryConsultPublicOfficeRate12plus: MetricConfig = {
  "key": "worry-consult-public-office-rate-12plus",
  "title": "悩みを公的な相談窓口に相談している人の割合",
  "subtitle": "12歳以上の悩みがある人",
  "description": "12歳以上の悩みやストレスがある人のうち、「公的な機関の相談窓口を利用している」と答えた人の割合。",
  "note": "2022年の大規模調査の値。入院している人は含まない。抽出調査で、人数は千人単位の推計値。複数回答。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041082",
    "cdTab": "3140",
    "cdCat03": "110",
    "cdCat04": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "160"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041082"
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
        "statsDataId": "0003442415",
        "cdTab": "3140",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003442415"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004069441",
        "cdTab": "4910",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004069441"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004061955",
        "cdTab": "4910",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004061955"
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
