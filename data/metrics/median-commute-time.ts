import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medianCommuteTime: MetricConfig = {
  "key": "median-commute-time",
  "title": "通勤時間の中央値",
  "description": "家計を主に支える人が雇用者である主世帯の、その人の通勤時間の中位数。",
  "note": "家計を主に支える人が会社などに雇われている世帯だけが対象で、自営業などの世帯は含まない。中位数は、通勤時間を短い順に並べたとき真ん中に来る値。",
  "unit": "分",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021694",
    "cdCat01": "0",
    "cdCat02": "0",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021694"
  },
  "supplementalSources": [
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083934",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083934"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2023
    ]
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
