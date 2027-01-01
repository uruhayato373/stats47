import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmOtherDirectStoreShare: MetricConfig = {
  "key": "farm-other-direct-store-share",
  "title": "道の駅などの直売所に出す農業経営体の割合",
  "description": "農産物を販売した農業経営体のうち、自営ではない農産物直売所で販売したものの割合。",
  "note": "複数の出荷先に出す経営体は、それぞれに数える。分母は農産物を販売した農業経営体。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926062",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "011"
      ],
      "denominatorCodes": [
        "003"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926062"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072874",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1011"
      ],
      "denominatorCodes": [
        "1003"
      ]
    },
    "areaTables": "agri-census-2020-34",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072874"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168830",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011"
          ],
          "denominatorCodes": [
            "003"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168830"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2015,
      2020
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
