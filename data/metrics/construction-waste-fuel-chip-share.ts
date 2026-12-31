import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionWasteFuelChipShare: MetricConfig = {
  "key": "construction-waste-fuel-chip-share",
  "title": "燃料用チップのうち建設廃材の割合",
  "description": "事業所が燃料にした木材チップのうち、建設資材の廃棄物から作ったものの割合。",
  "note": "木質バイオマスを発電機やボイラーで使う事業所が対象。家庭の薪ストーブなどは含まない。",
  "unit": "％",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045594",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1013"
      ],
      "denominatorCodes": [
        "1006"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木質バイオマスエネルギー利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004045594"
  },
  "denominator": "none",
  "surveyId": "woody-biomass-energy-survey",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045564",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1013"
          ],
          "denominatorCodes": [
            "1006"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045564"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874379",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "008"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874379"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003223349",
        "cdTab": "02",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "170"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003223349"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003296649",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "008"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003296649"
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
      2018,
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
