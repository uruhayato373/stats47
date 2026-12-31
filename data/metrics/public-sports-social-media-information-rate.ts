import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSportsSocialMediaInformationRate: MetricConfig = {
  "key": "public-sports-social-media-information-rate",
  "title": "SNSで情報を出す公共スポーツ施設の割合",
  "description": "社会体育施設のうち、SNSで情報を提供したものの割合。",
  "note": "社会体育施設（公民館などとは別に、地方公共団体などがスポーツのために置く施設）が対象。調査の前年度1年間の実績。複数回答の調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348935",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "124"
      ],
      "denominatorCodes": [
        "020"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348935"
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
