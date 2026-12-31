import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const integratedChildcareCenterFemaleDirectorShare: MetricConfig = {
  "key": "integrated-childcare-center-female-director-share",
  "title": "認定こども園の女性園長の割合",
  "subtitle": "幼保連携型",
  "description": "幼保連携型認定こども園の本務の園長のうち女性の割合。",
  "note": "幼保連携型認定こども園が対象で、幼稚園型や保育所型などの認定こども園は含まない。園の数が県の移行状況で大きく違う。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003268201",
    "cdCat01": "00000",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "0000000720"
      ],
      "denominatorCodes": [
        "0000000710",
        "0000000720"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003268201"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174000",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174000"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141516",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141516"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
