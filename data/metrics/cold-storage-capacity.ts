import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coldStorageCapacity: MetricConfig = {
  "key": "cold-storage-capacity",
  "title": "冷凍・冷蔵工場の冷蔵能力",
  "description": "水産物を扱う冷凍・冷蔵工場の冷蔵能力の合計。",
  "note": "水産物を扱う冷凍・冷蔵工場が対象。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001844596",
    "cdCat01": "001",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001844596"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2018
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
