import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const passportUncollectedLapseCount: MetricConfig = {
  "key": "passport-uncollected-lapse-count",
  "title": "受け取られずに失効したパスポートの数",
  "description": "申請して作られたのに受け取りに来ないまま失効した一般旅券の数。",
  "note": "申請した都道府県で数える。",
  "unit": "件",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0003299841",
    "displayName": "旅券統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003299841"
  },
  "denominator": "none",
  "surveyId": "passport-statistics",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2019
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
