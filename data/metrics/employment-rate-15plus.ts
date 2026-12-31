import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employmentRate15plus: MetricConfig = {
  "key": "employment-rate-15plus",
  "title": "働いている人の割合",
  "subtitle": "15歳以上",
  "description": "15歳以上の人のうち、ふだん収入を得る仕事をしている人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。有業者は、ふだん収入を得るための仕事をしている人(休んでいる人を含む)。分母は15歳以上の全員で、学生や高齢者も含むため、年齢構成の影響を受ける。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008447",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008447"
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
        "statsDataId": "0003222777",
        "cdTab": "001-2017",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222777"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090144",
        "cdTab": "001",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090144"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004572",
        "cdTab": "001",
        "cdCat01": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004572"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2012,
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
