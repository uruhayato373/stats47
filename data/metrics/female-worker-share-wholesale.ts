import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleWorkerShareWholesale: MetricConfig = {
  "key": "female-worker-share-wholesale",
  "title": "卸売業で働く人に占める女性の割合",
  "description": "経済センサス‐活動調査で、卸売業の事業所の従業者のうち女性の割合。",
  "note": "2012・2016・2021年は経済センサス‐活動調査、ほかの年は商業統計調査の値で、調査によって対象の事業所が少し違う。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003258",
    "cdCat01": "I1",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "725-2021"
      ],
      "denominatorCodes": [
        "723-2021"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003258"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003406577",
        "cdTab": "812",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "180",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003406577"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003406575",
        "cdTab": "812",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "180",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003406575"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014350",
        "cdCat01": "020020000",
        "cdCat02": "010000000",
        "cdCat03": "010010000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "010020000"
          ],
          "denominatorCodes": [
            "010000000"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014350"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149487",
        "cdCat01": "0020310",
        "cdCat02": "020010000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "020020000"
          ],
          "denominatorCodes": [
            "020000000"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149487"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2012,
      2014,
      2016,
      2021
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
