import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industryAccommodationFoodScheduledHours: MetricConfig = {
  "key": "industry-accommodation-food-scheduled-hours",
  "title": "宿泊業・飲食サービス業の月の労働時間（残業を除く）",
  "description": "企業規模10人以上の事業所の一般労働者（短時間労働者を除く）のうち、宿泊業・飲食サービス業で働く人の、6月の所定内の実労働時間の平均。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。",
  "unit": "時間",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003426933",
    "cdTab": "04,36",
    "cdCat01": "01",
    "cdCat02": "01",
    "cdCat03": "01",
    "cdCat04": "83",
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
