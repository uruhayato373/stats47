import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const autopsiedDeathCount: MetricConfig = {
  "key": "autopsied-death-count",
  "title": "解剖が行われた死亡者数",
  "description": "死亡診断書や死体検案書で「解剖有り」とされた死亡者の数。",
  "note": "日本における日本人が対象で、亡くなった人の住所がある都道府県で数える。解剖の種類 (病理解剖・法医解剖など) は区別していない。件数は亡くなった人の住所地で数え、解剖した場所ではない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003412014",
    "cdTab": "10100",
    "cdCat01": "000000",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412014"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
