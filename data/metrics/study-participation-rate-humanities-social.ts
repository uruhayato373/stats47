import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const studyParticipationRateHumanitiesSocial: MetricConfig = {
  "key": "study-participation-rate-humanities-social",
  "title": "歴史や政治経済を学ぶ人の割合",
  "subtitle": "10歳以上",
  "description": "10歳以上の人のうち、過去1年間に人文・社会科学（歴史・政治・経済など）の学習・研究をした人の割合。",
  "note": "1996年調査の値。標本調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000091288",
    "cdCat01": "000",
    "cdCat02": "011",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000091288"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 1996,
    "reason": "平成13年以降の社会生活基本調査の学習・研究の種類に、この項目が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 1996
  },
  "yearFormat": "calendar",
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
