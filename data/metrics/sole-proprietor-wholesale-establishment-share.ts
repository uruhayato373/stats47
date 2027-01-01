import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorWholesaleEstablishmentShare: MetricConfig = {
  "key": "sole-proprietor-wholesale-establishment-share",
  "title": "卸売業の事業所に占める個人経営の割合",
  "description": "経済センサス‐活動調査で、卸売業の事業所のうち個人が経営する事業所の割合。",
  "note": "2012・2016・2021年は経済センサス‐活動調査、ほかの年は商業統計調査の値で、調査によって対象の事業所が少し違う。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003256",
    "cdCat01": "9",
    "cdCat02": "I1",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "712-2021"
      ],
      "denominatorCodes": [
        "701-2021"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003256"
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404625",
        "cdCat01": "100",
        "cdCat03": "180",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404625"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404603",
        "cdCat01": "100",
        "cdCat03": "180",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404603"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1982,
        1985,
        1988,
        1991,
        1994,
        1997,
        1999,
        2002,
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014348",
        "cdCat02": "010000000",
        "cdCat03": "010010000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010020000"
          ],
          "denominatorCodes": [
            "010000000"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014348"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149485",
        "cdCat02": "020010000",
        "cdCat03": "10170",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -10
        },
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0010230"
          ],
          "denominatorCodes": [
            "0010210"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149485"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149485",
        "cdCat02": "020010000",
        "cdCat03": "10200",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0010230"
          ],
          "denominatorCodes": [
            "0010210"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149485"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1982,
      1985,
      1988,
      1991,
      1994,
      1997,
      1999,
      2002,
      2004,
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
