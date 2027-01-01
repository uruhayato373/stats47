import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalForestShare: MetricConfig = {
  "key": "national-forest-share",
  "title": "森林のうち国有林の割合",
  "description": "森林面積のうち国が持つ森林 (国有林) の割合。",
  "note": "現況森林面積 (実際に森林になっている土地) の値。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931565",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "002"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931565"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072903",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-63",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072903"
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
        "statsDataId": "0003196862",
        "cdCat03": "120",
        "cdTab": "0050",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196862"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003279491",
        "cdCat02": "120",
        "cdTab": "0050",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279491"
      },
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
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
