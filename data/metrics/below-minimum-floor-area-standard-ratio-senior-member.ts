import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const belowMinimumFloorAreaStandardRatioSeniorMember: MetricConfig = {
  "key": "below-minimum-floor-area-standard-ratio-senior-member",
  "title": "高齢者のいる世帯で住まいが狭い割合",
  "description": "住宅・土地統計調査の65歳以上の世帯員がいる主世帯のうち、住まいの広さが最低居住面積水準に満たない世帯の割合。",
  "note": "標本調査の推計値。最低居住面積水準は、健康で文化的な生活に必要とされる住宅の広さ (単身者は25平方メートル、2人以上は10平方メートル×世帯人数+10平方メートルが基本)。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021842",
    "cdCat01": "S1",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "11",
        "12"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021842"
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
        "statsDataId": "0003355661",
        "cdCat01": "S1",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "11",
            "12"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355661"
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
    "colorScheme": "interpolateReds",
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
