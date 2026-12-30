import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const earthBurialCount: MetricConfig = {
  "key": "earth-burial-count",
  "title": "土葬された遺体の数",
  "description": "火葬をせずに埋葬した死体の数。死胎は含まない。",
  "note": "値のない県は、土葬の件数が無い県。全国でも件数が少なく、数件の違いで順位が大きく動く。",
  "unit": "件",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066833",
    "cdTab": "0970",
    "cdCat01": "110",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066833"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
  "isActive": true,
};
