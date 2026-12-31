import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const theaterEvaluationPublicationRate: MetricConfig = {
  "key": "theater-evaluation-publication-rate",
  "title": "運営の評価結果を公表する劇場・音楽堂の割合",
  "description": "劇場・音楽堂等のうち、運営状況の評価結果を公表した施設の割合。",
  "note": "劇場・音楽堂等が対象。調査年の10月1日現在の状況。評価は前年度の実施状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348987",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "50"
      ],
      "denominatorCodes": [
        "10"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348987"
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
