import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const integratedChildcareCenterTeachersOnChildcareLeave: MetricConfig = {
  "key": "integrated-childcare-center-teachers-on-childcare-leave",
  "title": "育児休業中の認定こども園の保育教諭などの数",
  "subtitle": "幼保連携型",
  "description": "幼保連携型認定こども園の本務の教育・保育職員のうち、5月1日現在で育児休業を取っている人の数。",
  "note": "幼保連携型認定こども園が対象で、幼稚園型や保育所型などの認定こども園は含まない。園の数が県の移行状況で大きく違う。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003204901",
    "cdCat03": "01800",
    "cdCat06": "00000",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "0000009340",
        "0000009360"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003204901"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003144054",
        "cdCat04": "01400",
        "cdCat01": "00000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "0000009340",
            "0000009360"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144054"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースの2017年度の県別の表は公立だけで、国公私立の合計が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
