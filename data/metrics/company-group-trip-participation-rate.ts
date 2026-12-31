import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companyGroupTripParticipationRate: MetricConfig = {
  "key": "company-group-trip-participation-rate",
  "title": "社員旅行など職場の団体旅行に行く人の割合",
  "subtitle": "15歳以上",
  "description": "15歳以上の人のうち、過去1年間に職場の団体旅行をした人の割合。",
  "note": "1986年調査の値で、対象は15歳以上。標本調査。",
  "unit": "％",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0000090222",
    "cdCat01": "000",
    "cdCat02": "024",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000090222"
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
