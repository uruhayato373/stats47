import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const studyMethodMunicipalClassRate: MetricConfig = {
  "key": "study-method-municipal-class-rate",
  "title": "市町村の学級・講座で学ぶ人の割合",
  "subtitle": "15歳以上",
  "description": "15歳以上の人のうち、過去1年間に市町村の学級・講座・教室などで学習・研究をした人の割合。",
  "note": "1986年調査の値で、対象は15歳以上。標本調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000090210",
    "cdCat01": "000",
    "cdCat02": "017",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000090210"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 1986,
    "reason": "1991年より後の社会生活基本調査に、この区分の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1986,
    "to": 1986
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
