import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inHospitalMidwiferyRateHospital: MetricConfig = {
  "key": "in-hospital-midwifery-rate-hospital",
  "title": "分娩を扱う病院のうち院内助産がある割合",
  "description": "分娩を扱う病院のうち、助産師が中心になって出産を支える院内助産の仕組みがある施設の割合。",
  "note": "病院の所在地で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024872",
    "cdTab": "50",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "5"
      ],
      "denominatorCodes": [
        "2"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024872"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002035",
        "cdTab": "50",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "5"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002035"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295966",
        "cdTab": "50",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "5"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295966"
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
