import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sideJobAverageWeeklyHours: MetricConfig = {
  "key": "side-job-average-weekly-hours",
  "title": "副業の1週間の労働時間",
  "description": "副業をだいたい規則的にしている人の、副業の1週間の平均就業時間。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。季節的・不規則な副業をする人は含まない。",
  "unit": "時間",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008513",
    "cdTab": "038-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008513"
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
  "isActive": true
};
