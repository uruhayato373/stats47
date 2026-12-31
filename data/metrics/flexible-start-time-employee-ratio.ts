import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const flexibleStartTimeEmployeeRatio: MetricConfig = {
  "key": "flexible-start-time-employee-ratio",
  "title": "始業時間が決まっていないフルタイム勤務の人の割合",
  "description": "雇用されている人のうち、フルタイムで始業時間が固定されていない働き方（フレックスタイム、裁量労働、交替制など）の人の割合。",
  "note": "交替制勤務などで会社が始業時間を決める人も含むため、フレックスタイム制の導入率ではない。標本調査。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003456356",
    "cdTab": "202101A02",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003456356"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188423",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdCat05": "0",
        "cdCat06": "H02",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188423"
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
