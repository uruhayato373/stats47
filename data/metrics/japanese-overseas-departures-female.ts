import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const japaneseOverseasDeparturesFemale: MetricConfig = {
  "key": "japanese-overseas-departures-female",
  "title": "海外渡航した日本人女性の数",
  "description": "その年に日本から出国した日本人女性の延べ人数。",
  "note": "出入国の手続きをした日本人を、住所地の都道府県で数えた延べ人数。同じ人が何度出国しても回数分を数える。感染症の流行で渡航が制限された年は大きく減っている。",
  "unit": "人",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0003288060",
    "cdTab": "120",
    "cdCat01": "120",
    "cdCat02": "100",
    "displayName": "出入国管理統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003288060"
  },
  "denominator": "none",
  "surveyId": "immigration-control-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2025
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
