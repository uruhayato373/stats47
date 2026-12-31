import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sawmillDomesticRoundwoodShare: MetricConfig = {
  "key": "sawmill-domestic-roundwood-share",
  "title": "製材工場が使う丸太の国産材の割合",
  "description": "製材工場に入荷した素材のうち国産材が占める割合。",
  "note": "製材工場が対象。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066024",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1004"
      ],
      "denominatorCodes": [
        "1002"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066024"
  },
  "denominator": "none",
  "surveyId": "wood-supply-demand-report",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017619",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1004"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017619"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001935386",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935386"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2021
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
