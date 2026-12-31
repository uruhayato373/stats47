import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const teacherIctLessonPreparationSkillRateSpecialNeeds: MetricConfig = {
  "key": "teacher-ict-lesson-preparation-skill-rate-special-needs",
  "title": "授業の準備や評価にICTを使える教員の割合",
  "subtitle": "特別支援学校",
  "description": "学校における教育の情報化の実態等に関する調査で、公立の特別支援学校の教員のうち、教材研究・指導の準備・評価などにICTを活用できる割合。",
  "note": "公立学校が対象。教員の自己評価をもとにした値で、分類内の各項目で「できる」側に回答した割合の平均。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003290723",
    "cdCat01": "100",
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
