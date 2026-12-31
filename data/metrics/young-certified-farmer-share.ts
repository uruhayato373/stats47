import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const youngCertifiedFarmerShare: MetricConfig = {
  "key": "young-certified-farmer-share",
  "title": "認定農業者のうち39歳以下の割合",
  "description": "年齢が分かる認定農業者のうち39歳以下の割合。",
  "note": "法人を除く認定農業者の年齢。市町村と都道府県が認定した数で、国の認定は含まない。各年とも3月末時点。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049548",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1011",
        "1013",
        "1015"
      ],
      "denominatorCodes": [
        "1037"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業経営改善計画の営農類型別認定状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049548"
  },
  "denominator": "none",
  "surveyId": "certified-farmer-status",
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125023",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1001",
            "1003",
            "1005"
          ],
          "denominatorCodes": [
            "1027"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125023"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334093",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "001",
            "003",
            "005"
          ],
          "denominatorCodes": [
            "027"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334093"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003416877",
        "cdTab": "100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "100",
            "110",
            "120"
          ],
          "denominatorCodes": [
            "230"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003416877"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001916865",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "001",
            "003",
            "005"
          ],
          "denominatorCodes": [
            "027"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001916865"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125008",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1001",
            "1003",
            "1005"
          ],
          "denominatorCodes": [
            "1027"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125008"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002011904",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1001",
            "1003",
            "1005"
          ],
          "denominatorCodes": [
            "1027"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002011904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334084",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "001",
            "003",
            "005"
          ],
          "denominatorCodes": [
            "023"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334084"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002074545",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1001",
            "1003",
            "1005"
          ],
          "denominatorCodes": [
            "1027"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002074545"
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
