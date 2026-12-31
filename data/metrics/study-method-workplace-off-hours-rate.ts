import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const studyMethodWorkplaceOffHoursRate: MetricConfig = {
  "key": "study-method-workplace-off-hours-rate",
  "title": "職場で時間外に勉強する人の割合",
  "subtitle": "15歳以上",
  "description": "15歳以上の人のうち、過去1年間に職場で時間外の学習・研究をした人の割合。",
  "note": "1986年調査の値で、対象は15歳以上。標本調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000090210",
    "cdCat01": "000",
    "cdCat02": "022",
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
