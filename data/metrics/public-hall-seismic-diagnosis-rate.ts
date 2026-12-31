import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHallSeismicDiagnosisRate: MetricConfig = {
  "key": "public-hall-seismic-diagnosis-rate",
  "title": "旧耐震基準の公民館の耐震診断実施率",
  "description": "旧耐震基準の時期に建てた公民館のうち、耐震診断を実施した館の割合。",
  "note": "公民館（公民館類似施設は含まない）が対象。調査年の10月1日現在の状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003226703",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "30"
      ],
      "denominatorCodes": [
        "20"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003226703"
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
