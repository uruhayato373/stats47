import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalWorkerScheduledEarningsAge19OrYounger: MetricConfig = {
  "key": "general-worker-scheduled-earnings-age-19-or-younger",
  "title": "フルタイムで働く人の月給（残業代を除く）",
  "subtitle": "19歳以下",
  "description": "企業規模10人以上の事業所の一般労働者（短時間労働者を除く）のうち、19歳以下の人の6月分の所定内給与額の平均（男女計）。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。残業代と賞与は含まない。",
  "unit": "千円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003426933",
    "cdTab": "10,42",
    "cdCat01": "01",
    "cdCat02": "02",
    "cdCat03": "01",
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
