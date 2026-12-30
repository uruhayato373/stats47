import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childcareEmployeeChildCareDayOffUseRate: MetricConfig = {
  "key": "childcare-employee-child-care-day-off-use-rate",
  "title": "育児をしながら勤める人の子の看護休暇の利用率",
  "description": "小学校入学前の子の育児をしている雇用者のうち、子の看護休暇制度を利用した人の割合。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。小学校入学前の子を育てる雇用者全体が分母で、出産した人や子が生まれた人に対する割合 (一般にいう育休取得率) とは別の値。自営業主などは含まず、制度利用の有無が不詳の人は分母から除く。",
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
        "13"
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
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
