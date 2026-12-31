import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const certifiedFarmerMixedFarmingShare: MetricConfig = {
  "key": "certified-farmer-mixed-farming-share",
  "title": "認定農業者に占める複合経営の割合",
  "description": "認定農業者のうち複合経営の割合。",
  "note": "市町村が認定した分で、都道府県と国の認定は含まない。各年とも3月末時点。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049352",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1018"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業経営改善計画の営農類型別認定状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049352"
  },
  "denominator": "none",
  "surveyId": "certified-farmer-status",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001916867",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "017"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001916867"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334095",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "017"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334095"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003416879",
        "cdTab": "100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "260"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003416879"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002011906",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1018"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002011906"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334086",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "017"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334086"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002074547",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1018"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002074547"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1018"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125010"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125045",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1018"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125045"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2017,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024,
      2025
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
