import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const integratedSchoolAffairsSystemRateSpecialNeeds: MetricConfig = {
  "key": "integrated-school-affairs-system-rate-special-needs",
  "title": "統合型校務支援システムの割合",
  "subtitle": "特別支援学校",
  "description": "学校における教育の情報化の実態等に関する調査で、公立の特別支援学校の校務支援システムを整備している学校のうち、統合型を整備している学校の割合。",
  "note": "公立学校が対象。分母は校務支援システムを整備している学校。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003273183",
    "cdCat01": "340",
    "cdCat02": "170",
    "displayName": "学校における教育の情報化の実態等に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003273183"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003273194",
    "cdCat01": "340",
    "cdCat02": "170",
    "areaTables": "school-ict-municipal-2016",
    "displayName": "学校における教育の情報化の実態等に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003273194"
  },
  "denominator": "none",
  "surveyId": "school-ict-environment-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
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
