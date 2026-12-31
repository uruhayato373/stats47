import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const museumLikeFacilitySocialMediaInformationRate: MetricConfig = {
  "key": "museum-like-facility-social-media-information-rate",
  "title": "SNSで情報を出す博物館類似施設の割合",
  "description": "博物館類似施設のうち、SNSを使って情報を提供した施設の割合。",
  "note": "博物館類似施設（博物館と同種の事業をし、登録や指定を受けていない施設）が対象。調査の前年度1年間の実績。複数回答の調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348848",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "124"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348848"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
