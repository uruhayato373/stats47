import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const belowMinimumFloorAreaStandardRatio5Person: MetricConfig = {
  "key": "below-minimum-floor-area-standard-ratio-5-person",
  "title": "五人暮らし世帯で住まいが狭い割合",
  "description": "住宅・土地統計調査の5人の主世帯のうち、住まいの広さが最低居住面積水準に満たない世帯の割合。",
  "note": "標本調査の推計値。最低居住面積水準は、健康で文化的な生活に必要とされる住宅の広さ (単身者は25平方メートル、2人以上は10平方メートル×世帯人数+10平方メートルが基本)。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021766",
    "cdCat01": "0",
    "cdCat02": "5",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021766"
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
        "statsDataId": "0003355630",
        "cdCat01": "0",
        "cdCat02": "5",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355630"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105290",
        "cdCat01": "00000",
        "cdCat03": "00005",
        "cdCat04": "00001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00003"
          ],
          "denominatorCodes": [
            "00002",
            "00003"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105290"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010143",
        "cdTab": "36",
        "cdCat01": "00",
        "cdCat02": "00",
        "cdCat03": "05",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "02"
          ],
          "denominatorCodes": [
            "01",
            "02"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010143"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013,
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
