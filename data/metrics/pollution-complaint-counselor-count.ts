import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pollutionComplaintCounselorCount: MetricConfig = {
  "key": "pollution-complaint-counselor-count",
  "title": "公害苦情相談員の人数",
  "description": "都道府県と市区町村に置かれ、公害の苦情の相談と処理にあたる公害苦情相談員の人数。",
  "note": "専任と兼任の合計。",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003293462",
    "cdCat01": "110",
    "displayName": "公害苦情調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003293462"
  },
  "denominator": "none",
  "surveyId": "pollution-complaint-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1999,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
