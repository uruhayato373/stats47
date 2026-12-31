import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const museumLikeFacilityExternalEvaluationRate: MetricConfig = {
  "key": "museum-like-facility-external-evaluation-rate",
  "title": "運営の外部評価を行う博物館類似施設の割合",
  "description": "博物館類似施設のうち、運営の状況について外部の評価を受けた施設の割合。",
  "note": "博物館類似施設（博物館と同種の事業をし、登録や指定を受けていない施設）が対象。調査年の10月1日現在の状況。評価は前年度の実施状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348834",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "40"
      ],
      "denominatorCodes": [
        "10"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348834"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2015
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
