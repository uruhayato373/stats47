import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const japaneseOverseasDeparturesFemaleShare: MetricConfig = {
  "key": "japanese-overseas-departures-female-share",
  "title": "日本人の海外渡航者に占める女性の割合",
  "description": "日本から出国した日本人の延べ人数のうち、女性が占める割合。",
  "note": "出入国の手続きをした日本人を、住所地の都道府県で数えた延べ人数。同じ人が何度出国しても回数分を数える。感染症の流行で渡航が制限された年は大きく減っている。",
  "unit": "％",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0003288060",
    "cdTab": "120",
    "cdCat02": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110",
        "120"
      ]
    },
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
