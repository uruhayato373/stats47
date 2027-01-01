import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicNightEmergencyDailyRate: MetricConfig = {
  "key": "clinic-night-emergency-daily-rate",
  "title": "ほぼ毎日夜間の救急に対応する診療所の割合",
  "description": "一般診療所のうち、深夜を含む夜間の救急対応をほぼ毎日行っている施設の割合。",
  "note": "一般診療所の所在地で数える。3年に1度の詳しい調査の値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002114",
    "cdTab": "8",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002114"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295982",
        "cdTab": "8",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295982"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124641",
        "cdTab": "8",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "5"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124641"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024897",
        "cdTab": "8",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024897"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003078449",
        "cdTab": "8",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003078449"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2014,
      2017,
      2020,
      2023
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
