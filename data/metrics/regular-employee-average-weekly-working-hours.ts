import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const regularEmployeeAverageWeeklyWorkingHours: MetricConfig = {
  "key": "regular-employee-average-weekly-working-hours",
  "title": "正社員の1週間の平均労働時間",
  "description": "正規の職員・従業員の、主な仕事のふだんの1週間の平均就業時間。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。年間200日未満で、仕事の日が不規則な人や季節的な人は含まない。",
  "unit": "時間",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008475",
    "cdTab": "036-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "cdCat04": "11",
    "cdCat05": "0",
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008475"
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
