import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coldStorageWarehouseBusinessPlantCount: MetricConfig = {
  "key": "cold-storage-warehouse-business-plant-count",
  "title": "冷蔵倉庫業を営む水産の冷凍・冷蔵工場の数",
  "description": "水産物を扱う冷凍・冷蔵工場のうち、冷蔵倉庫業を営む工場の数。",
  "note": "水産物を扱う冷凍・冷蔵工場が対象。",
  "unit": "工場",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001844585",
    "cdCat01": "002",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001844585"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119002",
        "cdTab": "320",
        "cdCat01": "12",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119002"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2018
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
