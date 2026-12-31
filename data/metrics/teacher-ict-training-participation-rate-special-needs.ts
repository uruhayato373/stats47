import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const teacherIctTrainingParticipationRateSpecialNeeds: MetricConfig = {
  "key": "teacher-ict-training-participation-rate-special-needs",
  "title": "ICT活用指導の研修を受けた教員の割合",
  "subtitle": "特別支援学校",
  "description": "学校における教育の情報化の実態等に関する調査で、公立の特別支援学校の教員のうち、ICT活用指導力の各項目に関する研修を受講した割合。",
  "note": "公立学校が対象。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003290723",
    "cdCat01": "200",
    "cdCat02": "170",
    "displayName": "学校における教育の情報化の実態等に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003290723"
  },
  "denominator": "none",
  "surveyId": "school-ict-environment-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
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
