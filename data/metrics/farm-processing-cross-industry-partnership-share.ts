import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmProcessingCrossIndustryPartnershipShare: MetricConfig = {
  "key": "farm-processing-cross-industry-partnership-share",
  "title": "他産業と連携している農産加工事業体の割合",
  "description": "農業経営体と農協などが営む農産物の加工事業のうち、食品製造業や流通業、観光産業などと連携している事業体の割合。",
  "note": "農業経営体や農業協同組合などを対象にした標本調査からの推計値。調査対象が特定される県の値は公表されないことがある。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038814",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1040"
      ],
      "denominatorCodes": [
        "1039"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "6次産業化総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038814"
  },
  "denominator": "none",
  "surveyId": "sixth-industry-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111809",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1040"
          ],
          "denominatorCodes": [
            "1039"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111809"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066808",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1039"
          ],
          "denominatorCodes": [
            "1038"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066808"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995881",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1039"
          ],
          "denominatorCodes": [
            "1038"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995881"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001902548",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001902548"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879369",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879369"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001785982",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001785982"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003282420",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003282420"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295101",
        "cdTab": "100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "190"
          ],
          "denominatorCodes": [
            "140"
          ]
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295101"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216352",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216352"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2023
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
