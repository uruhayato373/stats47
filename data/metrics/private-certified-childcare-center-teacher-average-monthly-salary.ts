import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateCertifiedChildcareCenterTeacherAverageMonthlySalary: MetricConfig = {
  "key": "private-certified-childcare-center-teacher-average-monthly-salary",
  "title": "私立こども園の教員の平均給料月額",
  "description": "私立こども園の本務教員の給料月額の平均。",
  "note": "私立こども園の本務教員が対象。教員個人調査の結果で、調査年の時点。給料は本俸で、手当は含まない。",
  "unit": "千円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259576",
    "cdCat01": "170",
    "cdCat02": "100",
    "cdCat03": "140",
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259576"
  },
  "denominator": "none",
  "surveyId": "school-teachers-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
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
