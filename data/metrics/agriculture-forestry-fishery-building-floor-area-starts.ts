import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agricultureForestryFisheryBuildingFloorAreaStarts: MetricConfig = {
  "key": "agriculture-forestry-fishery-building-floor-area-starts",
  "title": "農林水産業の建物の着工床面積",
  "description": "年度中に工事が始まった農林水産業用建築物の床面積の合計。",
  "note": "年度 (4月〜翌3月) の合計。新築・増築・改築を合わせた値。大きな建物が1棟着工するだけで、その年度の値が大きく増える。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003117503",
    "cdTab": "13",
    "cdCat01": "11",
    "cdCat02": "30",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003117503"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2023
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "m²/10万人",
        "decimalPlaces": 0
      }
    ]
  },
  "isActive": true,
};
