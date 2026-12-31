import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonRegularToRegularJobChangeRate: MetricConfig = {
  "key": "non-regular-to-regular-job-change-rate",
  "title": "非正規から正社員に転職した人の割合",
  "description": "非正規の仕事をやめて転職した人のうち、今は正規の職員・従業員の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。過去5年間に前の仕事をやめて今の仕事に就いた人が対象。今の仕事が自営業などの人も分母に含む。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008545",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "cdCat04": "32",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "321"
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
        "cdCat03": "32",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "31"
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
