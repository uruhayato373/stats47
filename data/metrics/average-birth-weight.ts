import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageBirthWeight: MetricConfig = {
  "key": "average-birth-weight",
  "title": "出生時の平均体重",
  "description": "生まれた子の出生時の体重の平均 (男女の総数)。",
  "note": "県による差は小さい。小数第2位までの公表値のため、同じ値の県が多い。",
  "unit": "kg",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411615",
    "cdTab": "10390",
    "cdCat01": "00100",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411615"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
