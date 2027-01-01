import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const borrowedOrchardShareOfFarmEntityLand: MetricConfig = {
  "key": "borrowed-orchard-share-of-farm-entity-land",
  "title": "樹園地のうち借りている割合",
  "subtitle": "農業経営体が耕す面積",
  "description": "農業経営体が耕す樹園地の面積のうち、他人から借りている面積の割合。",
  "note": "農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926011",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "016"
      ],
      "denominatorCodes": [
        "014"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926011"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001926011",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "034"
          ],
          "denominatorCodes": [
            "032"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926011"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072851",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1016"
      ],
      "denominatorCodes": [
        "1014"
      ]
    },
    "areaTables": "agri-census-2020-11",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072851"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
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
