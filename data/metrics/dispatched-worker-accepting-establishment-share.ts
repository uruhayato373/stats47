import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dispatchedWorkerAcceptingEstablishmentShare: MetricConfig = {
  "key": "dispatched-worker-accepting-establishment-share",
  "title": "派遣社員を受け入れている事業所の割合",
  "description": "民営事業所のうち、ほかの会社から派遣された人が働いている事業所の割合。",
  "note": "出向者の受け入れは含まない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003112989",
    "cdCat02": "010",
    "cdCat03": "000",
    "cdCat04": "000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "008"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003112989"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032578",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "001",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "080"
          ],
          "denominatorCodes": [
            "003"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032578"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090056",
        "cdCat01": "000",
        "cdCat02": "010",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "905"
          ],
          "denominatorCodes": [
            "004"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090056"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218665",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "00010",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "905"
          ],
          "denominatorCodes": [
            "004"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218665"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004005647",
        "cdCat01": "AR",
        "cdCat02": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "109-2021"
          ],
          "denominatorCodes": [
            "102-2021"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004005647"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2009,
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
