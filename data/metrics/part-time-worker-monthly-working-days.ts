import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const partTimeWorkerMonthlyWorkingDays: MetricConfig = {
  "key": "part-time-worker-monthly-working-days",
  "title": "パートタイム労働者の月の出勤日数",
  "description": "企業規模10人以上の事業所の短時間労働者（1日または1週の所定労働時間が一般の労働者より短い人）の、6月の実労働日数の平均（男女計）。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。",
  "unit": "日",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004007140",
    "cdTab": "35",
    "cdCat01": "01",
    "cdCat02": "01",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004007140"
  },
  "denominator": "none",
  "surveyId": "wage-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2023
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
