import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const twoByFourHousingStarts: MetricConfig = {
  "key": "two-by-four-housing-starts",
  "title": "ツーバイフォー住宅の着工戸数",
  "description": "1年間に工事が始まったツーバイフォー工法（枠組壁工法）の新設住宅の戸数。",
  "note": "床や壁の面で建物を支える木造の工法の新設住宅。持ち家のほか賃貸や分譲も含む。1〜12月の合計。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114606",
    "cdTab": "19",
    "cdCat01": "11",
    "cdCat02": "12",
    "cdCat03": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114606"
  },
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture"
  ],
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
