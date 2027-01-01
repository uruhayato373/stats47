import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childcareEmployeeLeaveSystemUseRate: MetricConfig = {
  "key": "childcare-employee-leave-system-use-rate",
  "title": "育児をしながら勤める人の両立支援制度の利用率",
  "description": "小学校入学前の子の育児をしている雇用者のうち、育児休業等の制度 (育児休業、短時間勤務、子の看護休暇、残業の免除・制限、フレックス・時差出勤など) を利用した人の割合。",
  "note": "就業構造基本調査 (標本調査) の推計値で、調査した年の10月1日現在の状況。小学校入学前の子を育てる雇用者全体が分母で、出産した人や子が生まれた人に対する割合 (一般にいう育休取得率) とは別の値。自営業主などは含まず、制度利用の有無が不詳の人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008581",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008581"
  },
  "supplementalSources": [
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090226",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdTab": "031",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "006"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090226"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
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
  "isActive": true,
};
