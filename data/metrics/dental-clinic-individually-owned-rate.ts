import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalClinicIndividuallyOwnedRate: MetricConfig = {
  "key": "dental-clinic-individually-owned-rate",
  "title": "個人が開いている歯科診療所の割合",
  "description": "歯科診療所のうち、開設者が個人の施設の割合。",
  "note": "毎年10月1日現在。所在地で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004048426",
    "cdTab": "30",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "20"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004048426"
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
        "statsDataId": "0002013768",
        "cdTab": "30",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "20"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002013768"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002013847",
        "cdTab": "30",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "20"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002013847"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003421836",
        "cdTab": "30",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "20"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003421836"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404677",
        "cdTab": "30",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "20"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404677"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295989",
        "cdTab": "30",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "30"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295989"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004012003",
        "cdTab": "30",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "20"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004012003"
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
