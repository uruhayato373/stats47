import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicSmokeFreePremisesRate: MetricConfig = {
  "key": "clinic-smoke-free-premises-rate",
  "title": "敷地内を全面禁煙にしている診療所の割合",
  "description": "一般診療所のうち、敷地の全体を禁煙にしている施設の割合。",
  "note": "一般診療所の所在地で数える。3年に1度の詳しい調査の値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002118",
    "cdTab": "7",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "7"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002118"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024901",
        "cdTab": "7",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "7"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "medical-facility-survey",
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
