import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const registeredDomicilePopulation: MetricConfig = {
  "key": "registered-domicile-population",
  "title": "本籍人口",
  "description": "戸籍統計で、その県に本籍を置いている人の数。",
  "note": "住んでいる場所ではなく本籍地で数える。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324927",
    "cdTab": "110",
    "cdCat01": "100",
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
