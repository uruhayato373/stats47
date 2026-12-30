import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefabSteelHousingRatio: MetricConfig = {
  "key": "prefab-steel-housing-ratio",
  "title": "プレハブ住宅に占める鉄骨造の割合",
  "description": "プレハブ工法の新設住宅の着工戸数のうち、鉄骨造の戸数の割合。",
  "note": "工場で作った部材を現場で組み立てる工法の新設住宅が分母で、残りは木造と鉄筋コンクリート造。1〜12月の合計から計算し、着工戸数の少ない県は年による振れが大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114543",
    "cdTab": "19",
    "cdCat01": "11",
    "cdCat03": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114543",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "15"
      ],
      "denominatorCodes": [
        "11"
      ]
    }
  },
  "denominator": "none",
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
