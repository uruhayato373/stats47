import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const meetingGuidedFloorAreaStandardRatioRented: MetricConfig = {
  "key": "meeting-guided-floor-area-standard-ratio-rented",
  "title": "借家でゆとりある広さの住まいの世帯の割合",
  "description": "住宅・土地統計調査の借家に住む主世帯のうち、住まいの広さが誘導居住面積水準以上の世帯の割合。",
  "note": "標本調査の推計値。誘導居住面積水準は、豊かな生活のために望ましいとされる住宅の広さで、最低居住面積水準より広い。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021739",
    "cdCat01": "2",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "21"
      ],
      "denominatorCodes": [
        "21",
        "22"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021739"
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
        "statsDataId": "0003355621",
        "cdTab": "12-2018",
        "cdCat01": "2",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "21"
          ],
          "denominatorCodes": [
            "21",
            "22"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355621"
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
        "cdCat01": "00006",
        "cdCat03": "00000",
        "cdCat04": "00001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00005"
          ],
          "denominatorCodes": [
            "00005",
            "00006"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105290"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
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
