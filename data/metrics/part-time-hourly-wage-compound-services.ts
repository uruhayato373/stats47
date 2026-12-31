import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const partTimeHourlyWageCompoundServices: MetricConfig = {
  "key": "part-time-hourly-wage-compound-services",
  "title": "郵便局や農協など（複合サービス事業）のパートタイムの時給",
  "description": "企業規模10人以上の事業所の複合サービス事業で働く短時間労働者（1日または1週の所定労働時間が一般の労働者より短い人）の、1時間当たり所定内給与額の平均（男女計）。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。専門職の短時間勤務も含むため、平均が高くなる県がある。",
  "unit": "円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004007140",
    "cdTab": "43",
    "cdCat01": "01",
    "cdCat02": "98",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004007140"
  },
  "denominator": "none",
  "surveyId": "wage-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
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
