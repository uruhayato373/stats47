import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const socialFacilityResidenceRatio75Plus: MetricConfig = {
  "key": "social-facility-residence-ratio-75-plus",
  "title": "社会施設で暮らす75歳以上の割合",
  "description": "75歳以上の人のうち、老人ホームなどの社会施設に入所して暮らしている人の割合。",
  "note": "施設の所在地で数えるため、他県から入所した人も含む。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066064",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat04": "R4",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "23"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066064"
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
        "statsDataId": "0003445216",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat04": "R4",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "23"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445216"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003152500",
        "cdCat02": "0000",
        "cdCat03": "1790",
        "cdCat04": "0000",
        "cdCat05": "00710",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0270"
          ],
          "denominatorCodes": [
            "0010"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003152500"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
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
