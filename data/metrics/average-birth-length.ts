import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageBirthLength: MetricConfig = {
  "key": "average-birth-length",
  "title": "出生時の平均身長",
  "description": "生まれた子の出生時の身長の平均 (男女の総数)。",
  "note": "日本における日本人が対象で、母の住所がある都道府県で数える。県による差は小さく、同じ値の県が多い。",
  "unit": "cm",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411642",
    "cdCat01": "00590",
    "cdCat02": "00100",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411642"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
