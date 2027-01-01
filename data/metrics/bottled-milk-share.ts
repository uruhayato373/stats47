import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bottledMilkShare: MetricConfig = {
  "key": "bottled-milk-share",
  "title": "牛乳のうちびん入りで作る割合",
  "description": "工場で作った牛乳のうち、ガラスびんに詰めた分の割合。",
  "note": "10月の1か月の生産量で計算する。ガラスびんの値が非公表の区分は0として足すため、実際より小さくなる県がある。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049586",
    "cdCat03": "1001",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1003",
        "1005"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "牛乳乳製品統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049586"
  },
  "denominator": "none",
  "surveyId": "milk-dairy-statistics",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111787",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1003",
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111787"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003419835",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "030",
            "050"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003419835"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001997405",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1003",
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001997405"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003317049",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "001"
          ],
          "numeratorCodes": [
            "003",
            "005"
          ]
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003317049"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001724783",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "001"
          ],
          "numeratorCodes": [
            "003",
            "005"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001724783"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2018,
      2019,
      2021,
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
