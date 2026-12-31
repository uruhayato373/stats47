import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleSideJobRate: MetricConfig = {
  "key": "female-side-job-rate",
  "title": "女性の副業率",
  "description": "仕事をしている女性のうち、副業がある人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。副業は主な仕事以外に就いている仕事。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008468",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat03": "0",
    "cdCat04": "00",
    "cdCat05": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008468"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222937",
        "cdTab": "001-2017",
        "cdCat05": "2",
        "cdCat02": "0",
        "cdCat03": "0",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222937"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2022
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
