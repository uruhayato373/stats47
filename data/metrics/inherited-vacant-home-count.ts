import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inheritedVacantHomeCount: MetricConfig = {
  "key": "inherited-vacant-home-count",
  "title": "住民が相続・贈与で得た空き家の数",
  "description": "県内に住む世帯が所有する空き家のうち、相続や贈与で取得した住宅の戸数。空き家が他県にある場合も含む。",
  "note": "空き家がある県ではなく、所有する世帯が住む県で数える。千戸単位で公表される推計値のため、戸数の少ない県は誤差が大きい。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025682",
    "cdCat01": "0",
    "cdCat02": "4",
    "cdCat03": "0",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025682"
  },
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
        "decimalPlaces": 0
      }
    ]
  },
  "isActive": true,
};
