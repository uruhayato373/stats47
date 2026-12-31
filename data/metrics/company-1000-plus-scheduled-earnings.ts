import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const company1000PlusScheduledEarnings: MetricConfig = {
  "key": "company-1000-plus-scheduled-earnings",
  "title": "フルタイムで働く人の月給（残業代を除く）",
  "subtitle": "従業員1,000人以上の企業",
  "description": "従業員1,000人以上の企業の事業所で働く一般労働者の、6月分の所定内給与額の平均（男女計）。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。",
  "unit": "千円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003426933",
    "cdTab": "10,42",
    "cdCat01": "01",
    "cdCat02": "01",
    "cdCat03": "02",
    "cdCat04": "01",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003426933"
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
