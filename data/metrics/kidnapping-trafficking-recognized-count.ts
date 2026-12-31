import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kidnappingTraffickingRecognizedCount: MetricConfig = {
  "key": "kidnapping-trafficking-recognized-count",
  "title": "誘拐・人身売買の認知件数",
  "description": "警察が1年間に発生を認知した件数。人を連れ去る略取誘拐と人身売買。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003195003",
    "cdCat01": "100",
    "cdCat02": "150",
    "displayName": "犯罪統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003195003"
  },
  "denominator": "none",
  "surveyId": "police-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2016
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
