import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const petroleumTankTruckCount: MetricConfig = {
  "key": "petroleum-tank-truck-count",
  "title": "石油製品を運ぶタンクローリーの台数",
  "description": "ガソリンや灯油などの白油と、重油などの黒油を運ぶタンクローリーの台数の合計。",
  "note": "石油設備調査の対象の事業者が持つタンクローリーの台数。",
  "unit": "台",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003169781",
    "cdTab": "020",
    "cdCat01": "100",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "170",
        "230"
      ]
    },
    "displayName": "石油設備調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003169781"
  },
  "denominator": "none",
  "surveyId": "petroleum-equipment-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、石油設備調査の2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2008,
      2010,
      2012,
      2014,
      2016
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "台/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
