import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryCooperativeNonresidentOwnedForestShare: MetricConfig = {
  "key": "forestry-cooperative-nonresident-owned-forest-share",
  "title": "森林組合員の私有林のうち地区外の人が持つ割合",
  "description": "森林組合の組合員が所有する私有林の面積のうち、組合の地区外に住む人が所有する分の割合。",
  "note": "森林組合の一斉調査に調査票を出した組合の集計。組合の合併や未提出で年ごとに対象が変わる。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043649",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1006"
      ],
      "denominatorCodes": [
        "1002"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林組合一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043649"
  },
  "denominator": "none",
  "surveyId": "forest-owners-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111268",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1006"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111268"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002065851",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1006"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002065851"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006678",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1006"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006678"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001924399",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001924399"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015,
        2016,
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003408460",
        "cdTab": "0210",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "150"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408460"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2019,
      2020,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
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
