import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleFixedTermEmploymentRate: MetricConfig = {
  "key": "female-fixed-term-employment-rate",
  "title": "有期契約で働く女性の割合",
  "description": "役員を除く女性の雇用者のうち、雇用契約の期間に定めがある人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。期間の定めがあるか分からないと答えた人も分母に含む。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008416",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "00",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008416"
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
        "statsDataId": "0003222788",
        "cdTab": "001-2017",
        "cdCat01": "2",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "3"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222788"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086506",
        "cdCat01": "002",
        "cdCat03": "000",
        "cdCat04": "000",
        "cdCat05": "000",
        "cdTab": "031",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "008",
            "001",
            "009"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086506"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2017,
      2022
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
