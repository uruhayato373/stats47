import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const regularToNonRegularJobChangeRate: MetricConfig = {
  "key": "regular-to-non-regular-job-change-rate",
  "title": "正社員から非正規に転職した人の割合",
  "description": "正社員をやめて転職した人のうち、今は非正規の職員・従業員の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。過去5年間に前の仕事をやめて今の仕事に就いた人が対象。定年後の再雇用も含まれる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008545",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "cdCat04": "31",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "322"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008545"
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
        "statsDataId": "0003222845",
        "cdTab": "001-2017",
        "cdCat03": "31",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "32"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222845"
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
