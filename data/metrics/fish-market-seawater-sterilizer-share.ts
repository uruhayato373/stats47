import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishMarketSeawaterSterilizerShare: MetricConfig = {
  "key": "fish-market-seawater-sterilizer-share",
  "title": "海水の殺菌装置がある魚市場の割合",
  "description": "品質・衛生管理のための海水殺菌装置を備えた魚市場の割合。",
  "note": "卸売市場などの魚市場を対象とする。分母は衛生管理機器がある市場と無い市場の合計。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002146419",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002"
      ],
      "denominatorCodes": [
        "1001",
        "1007"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002146419"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119089",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "11"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119089"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003118918",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "11"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003118918"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001822500",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "001"
          ],
          "numeratorCodes": [
            "002"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001822500"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "fishery-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013,
      2018,
      2023
    ]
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
