import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const symptomTreatmentAcupunctureMassageShare: MetricConfig = {
  "key": "symptom-treatment-acupuncture-massage-share",
  "title": "自覚症状がある人のうちあん摩・はり・きゅうにかかる人の割合",
  "description": "国民生活基礎調査で、自覚症状がある人のうち、あん摩・はり・きゅうにかかっていると答えた人の割合。",
  "note": "自分で答える抽出調査の推計値。複数回答。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003137182",
    "cdTab": "178",
    "cdCat01": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003137182"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "e-Stat のデータベースに1998年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1998,
    "to": 1998
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
