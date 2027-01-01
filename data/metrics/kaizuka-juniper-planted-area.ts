import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kaizukaJuniperPlantedArea: MetricConfig = {
  "key": "kaizuka-juniper-planted-area",
  "title": "カイヅカイブキの作付面積",
  "description": "庭木などにするカイヅカイブキを育てている面積。",
  "note": "花木等生産状況調査の値。値が無い県は、生産が無いか公表されていない。",
  "unit": "a",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066784",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "花木等生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066784"
  },
  "denominator": "none",
  "surveyId": "flower-tree-production-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2021
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
