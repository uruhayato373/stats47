import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const recentMoveInMainHouseholdRatio: MetricConfig = {
  "key": "recent-move-in-main-household-ratio",
  "title": "直近3年ほどで引っ越してきた世帯の割合",
  "description": "住宅・土地統計調査の主世帯のうち、家計を主に支える人が調査の年か直前の2〜3年に今の住宅へ入居した世帯の割合。",
  "note": "標本調査の推計値。2023年は2021年1月〜2023年9月、2018年は2016年1月〜2018年9月の入居が対象。分母は入居時期が分かる世帯。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021712",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "10"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021712"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355548",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "10"
          ],
          "denominatorCodes": [
            "01",
            "02",
            "03",
            "04",
            "05",
            "06",
            "07",
            "08",
            "09",
            "10"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355548"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2018,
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
