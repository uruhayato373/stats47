import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHallOldSeismicStandardRate: MetricConfig = {
  "key": "public-hall-old-seismic-standard-rate",
  "title": "旧耐震基準の時期に建てた公民館の割合",
  "description": "公民館のうち、1981年の耐震基準改正より前に建てられた館の割合。",
  "note": "公民館（公民館類似施設は含まない）が対象。調査年の10月1日現在の状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003226703",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "20"
      ],
      "denominatorCodes": [
        "10"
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
    "colorScheme": "interpolateReds",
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
