import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lpgTankTruckCapacity: MetricConfig = {
  "key": "lpg-tank-truck-capacity",
  "title": "LPガスを運ぶタンクローリーの積める量",
  "description": "LPガス(液化石油ガス)を運ぶタンクローリーに積める量の合計。",
  "note": "石油設備調査の対象の事業者が持つタンクローリーの値。2010年以降は値が公表されている5〜7県だけ。",
  "unit": "t",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003169782",
    "cdTab": "030",
    "cdCat01": "100",
    "displayName": "石油設備調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003169782"
  },
  "denominator": "none",
  "surveyId": "petroleum-equipment-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、石油設備調査の2014年より後は、値のある県が3県しか無い"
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
      2014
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
        "unit": "t/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
