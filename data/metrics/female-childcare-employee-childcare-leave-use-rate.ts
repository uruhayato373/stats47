import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleChildcareEmployeeChildcareLeaveUseRate: MetricConfig = {
  "key": "female-childcare-employee-childcare-leave-use-rate",
  "title": "子育て中の女性の育児休業の利用率",
  "description": "育児をしている女性の雇用者のうち、育児休業を利用した人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。「育児をしている」は、小学校入学前の子の育児をいう。孫やきょうだいの子の世話は含まない。調査時点で未就学児を育てている人の利用で、その年に生まれた子の取得率(雇用均等基本調査)とは異なる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008581",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008581"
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
        "statsDataId": "0003223018",
        "cdTab": "001-2017",
        "cdCat01": "1",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "11"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003223018"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090226",
        "cdTab": "031",
        "cdCat01": "002",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001",
            "006"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090226"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
