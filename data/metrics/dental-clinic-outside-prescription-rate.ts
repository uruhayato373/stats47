import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalClinicOutsidePrescriptionRate: MetricConfig = {
  "key": "dental-clinic-outside-prescription-rate",
  "title": "歯科診療所の院外処方の割合",
  "description": "歯科診療所の外来患者に出した処方のうち、院外の薬局で薬を受け取る院外処方の割合。",
  "note": "歯科診療所の所在地で数える。3年に1度の詳しい調査の値。9月の1か月間の処方数。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002134",
    "cdTab": "33",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "7"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002134"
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
        "statsDataId": "0003320680",
        "cdTab": "33",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "7"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003320680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024916",
        "cdTab": "33",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "7"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024916"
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
