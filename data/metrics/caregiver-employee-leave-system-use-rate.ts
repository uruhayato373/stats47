import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const caregiverEmployeeLeaveSystemUseRate: MetricConfig = {
  "key": "caregiver-employee-leave-system-use-rate",
  "title": "介護をしながら勤める人の両立支援制度の利用率",
  "description": "ふだん家族の介護をしている雇用者のうち、介護休業等の制度 (介護休業、短時間勤務、介護休暇、残業の免除・制限、フレックス・時差出勤など) を利用した人の割合。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。自営業主などは含まない。制度利用の有無が不詳の人は分母から除く。複数の制度を使った人はそれぞれの制度に数える。標本が少なく、県ごとの推計の誤差は大きめ。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008585",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "00",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008585"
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
