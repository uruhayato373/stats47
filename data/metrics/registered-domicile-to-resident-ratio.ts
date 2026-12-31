import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const registeredDomicileToResidentRatio: MetricConfig = {
  "key": "registered-domicile-to-resident-ratio",
  "title": "住民に対する本籍人口の比率",
  "description": "本籍人口を住民基本台帳に基づく人口で割った比率。100%を超える県は、住んでいる人より本籍を置く人が多い。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324927",
    "cdCat01": "100",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "120"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "戸籍統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324927"
  },
  "denominator": "none",
  "surveyId": "family-register-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2025
  },
  "yearFormat": "fiscal",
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
