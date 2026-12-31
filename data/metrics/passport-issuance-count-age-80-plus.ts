import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const passportIssuanceCountAge80Plus: MetricConfig = {
  "key": "passport-issuance-count-age-80-plus",
  "title": "パスポートの発行数",
  "subtitle": "80歳以上",
  "description": "その年に発行された一般旅券（パスポート）のうち、80歳以上の人の分の数。",
  "note": "人口10万人当たりの値は、年代の人口ではなく総人口で割ったもの。",
  "unit": "冊",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0003297746",
    "cdCat01": "180",
    "displayName": "旅券統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003297746"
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
    "from": 2010,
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
        "unit": "冊/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
