import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const complaintsPestOutbreakCount: MetricConfig = {
  "key": "complaints-pest-outbreak-count",
  "title": "害虫などの発生の苦情件数",
  "description": "市区町村や都道府県の公害苦情の窓口が1年度に受け付けた苦情のうち、害虫などの発生に関するものの件数。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003292968",
    "cdCat01": "530",
    "displayName": "公害苦情調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003292968"
  },
  "denominator": "none",
  "surveyId": "pollution-complaint-survey",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "2004年度以降の表はこの区分を載せていない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2003
  },
  "yearFormat": "fiscal",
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
