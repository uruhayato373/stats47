import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const belowMinimumFloorAreaStandardRatioChildUnder3: MetricConfig = {
  "key": "below-minimum-floor-area-standard-ratio-child-under-3",
  "title": "3歳未満の子がいる夫婦世帯で住まいが狭い割合",
  "description": "住宅・土地統計調査の夫婦と3歳未満の者から成る世帯のうち、住まいの広さが最低居住面積水準に満たない世帯の割合。",
  "note": "標本調査の推計値。最低居住面積水準は、健康で文化的な生活に必要とされる住宅の広さ (単身者は25平方メートル、2人以上は10平方メートル×世帯人数+10平方メートルが基本)。世帯の型は夫婦以外でいちばん若い世帯員の年齢で分ける。65歳以上の人も同居する世帯は別の型になる。該当する世帯が少ない県は値の振れが大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021781",
    "cdCat01": "04",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "11",
        "12"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021781"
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
        "statsDataId": "0003355632",
        "cdCat01": "04",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "11",
            "12"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355632"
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
