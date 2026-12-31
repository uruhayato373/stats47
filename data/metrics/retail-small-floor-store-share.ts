import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retailSmallFloorStoreShare: MetricConfig = {
  "key": "retail-small-floor-store-share",
  "title": "売場面積50㎡未満の小さな小売店の割合",
  "description": "経済センサス‐活動調査で、小売業の事業所のうち売場面積が50平方メートル未満の事業所の割合。",
  "note": "面積が分からない事業所も分母に含み、売場の無い事業所は分子に含まない。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003261",
    "cdTab": "701-2021",
    "cdCat01": "I2",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "01",
        "02",
        "03",
        "04"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003261"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404626",
        "cdTab": "811",
        "cdCat02": "11970",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110",
            "120",
            "130",
            "150"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404626"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2021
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
