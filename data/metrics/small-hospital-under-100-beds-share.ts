import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smallHospitalUnder100BedsShare: MetricConfig = {
  "key": "small-hospital-under-100-beds-share",
  "title": "病床が100床未満の病院の割合",
  "description": "病院のうち、病床の数が99床以下の小さな病院の割合。",
  "note": "精神科病院を含むすべての病院が対象。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004011986",
    "cdTab": "50",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2",
        "3",
        "4",
        "5"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004011986"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002013731",
        "cdTab": "50",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3",
            "4",
            "5"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002013731"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002013830",
        "cdTab": "50",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3",
            "4",
            "5"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002013830"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420871",
        "cdTab": "50",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3",
            "4",
            "5"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420871"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003395707",
        "cdTab": "50",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3",
            "4",
            "5"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003395707"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003286306",
        "cdTab": "50",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3",
            "4",
            "5"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003286306"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048409",
        "cdTab": "50",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2",
            "3",
            "4",
            "5"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048409"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
      2020,
      2021,
      2022,
      2024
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
