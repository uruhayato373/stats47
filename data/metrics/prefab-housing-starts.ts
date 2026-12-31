import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefabHousingStarts: MetricConfig = {
  "key": "prefab-housing-starts",
  "title": "プレハブ住宅の着工戸数",
  "description": "1年間に工事が始まったプレハブ工法の新設住宅の戸数。",
  "note": "工場で作った部材を現場で組み立てる工法の新設住宅。1〜12月の合計。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114543",
    "cdTab": "19",
    "cdCat01": "11",
    "cdCat02": "11",
    "cdCat03": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114543"
  },
  "surveyId": "housing-starts-statistics",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2011,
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
        "unit": "戸/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
