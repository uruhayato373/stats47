import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdsNetWorth30mPlusRatio: MetricConfig = {
  "key": "households-net-worth-30m-plus-ratio",
  "title": "資産3000万円以上の世帯の割合",
  "subtitle": "単身世帯を含む",
  "description": "全国家計構造調査で、単身を含むすべての世帯のうち、資産額（負債を差し引いた額）が3000万円以上の世帯の割合。",
  "note": "資産額が分からない世帯を除いて計算した。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056282",
    "cdTab": "07-2024",
    "cdCat01": "00",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "15",
        "16",
        "17",
        "18",
        "19"
      ],
      "denominatorCodes": [
        "00R"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056282"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003440762",
        "cdTab": "07-2019",
        "cdCat01": "00",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "15",
            "16",
            "17",
            "18",
            "19"
          ],
          "denominatorCodes": [
            "00R"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440762"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2019,
      2024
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
