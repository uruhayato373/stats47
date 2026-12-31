import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const paidLeave21DaysOrMoreRatio: MetricConfig = {
  "key": "paid-leave-21-days-or-more-ratio",
  "title": "有給休暇を年21日以上取った雇用者の割合",
  "description": "年次有給休暇があり過去1年間続けて働いた雇用者のうち、取得日数が21日以上だった人の割合。",
  "note": "年次有給休暇が無い人と、1年間続けて働いていない人は分母に含めない。標本調査。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003456356",
    "cdTab": "202101A02",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "14"
      ],
      "denominatorCodes": [
        "11",
        "12",
        "13",
        "14"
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
        "cdCat04": "0",
        "cdCat06": "H02",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "14"
          ],
          "denominatorCodes": [
            "11",
            "12",
            "13",
            "14"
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
