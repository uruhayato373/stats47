import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const informationProcessingServiceIndustrySystemEngineerCount: MetricConfig = {
  "key": "information-processing-service-industry-system-engineer-count",
  "title": "情報処理・提供サービス業のシステムエンジニアの数",
  "description": "情報処理・提供サービス業の業務にたずさわる人のうち、システムエンジニアの数。",
  "note": "情報処理・提供サービス業を主な業務にしている事業所の分だけを数えた。ほかの業種の事業所が扱う分は含まない。事業所の所在地で集計した。",
  "unit": "人",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014427",
    "cdCat01": "040",
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014427"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "2009年以降の調査の県別の表のうち、全事業所を対象にしたものには、この区分が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2007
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
