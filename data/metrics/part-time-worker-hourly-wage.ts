import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const partTimeWorkerHourlyWage: MetricConfig = {
  "key": "part-time-worker-hourly-wage",
  "title": "パートタイム労働者の平均時給",
  "description": "賃金構造基本統計調査の短時間労働者（男女計・産業計）の1時間当たり所定内給与額。",
  "note": "6月分の給与を調べた標本調査の平均で、超過労働の給与と賞与は含まない。男女別の値は「女性パートタイムの給与」「男性パートタイムの給与」で見られる。賃金構造基本統計調査は5人以上の民営事業所と10人以上の公営事業所から選んだ標本の調査で、値は標本から推計した労働者の平均である。",
  "unit": "円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004007140",
    "cdTab": "43",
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
