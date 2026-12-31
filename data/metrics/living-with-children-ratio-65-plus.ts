import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const livingWithChildrenRatio65Plus: MetricConfig = {
  "key": "living-with-children-ratio-65-plus",
  "title": "子と同居している高齢者の割合",
  "description": "65歳以上の人のうち、子供と同じ世帯で暮らしている人の割合。",
  "note": "同じ世帯で暮らしているかどうかで判定し、同居しているか分からない人は分母から除く。世帯数ではなく人の数で数える。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065946",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "R2",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065946"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003450633",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "0",
        "cdCat04": "R2",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003450633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2025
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
