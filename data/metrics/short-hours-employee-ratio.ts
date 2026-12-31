import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const shortHoursEmployeeRatio: MetricConfig = {
  "key": "short-hours-employee-ratio",
  "title": "短時間勤務で働く雇用者の割合",
  "description": "雇用されている人のうち、勤務形態が短時間勤務の人の割合。",
  "note": "勤務形態は本人の回答による。標本調査。",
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
        "2"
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
            "2"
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
