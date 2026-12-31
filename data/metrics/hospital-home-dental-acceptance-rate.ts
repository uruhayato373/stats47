import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalHomeDentalAcceptanceRate: MetricConfig = {
  "key": "hospital-home-dental-acceptance-rate",
  "title": "歯科の訪問診療を受け入れる病院の割合",
  "subtitle": "病院に占める割合",
  "description": "歯科の訪問診療を受け入れている病院が、病院全体に占める割合。",
  "note": "調査年の10月1日現在。医療施設調査のうち3年に1度の詳しい調査の値。医療施設のある県で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024876",
    "cdTab": "50",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024876"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002040",
        "cdTab": "50",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2023
    ]
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "medical-facility-survey",
  "isActive": true,
};
