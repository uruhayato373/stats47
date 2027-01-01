import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyParticipationRateShigin: MetricConfig = {
  "key": "hobby-participation-rate-shigin",
  "title": "詩吟をする人の割合",
  "subtitle": "15歳以上",
  "description": "15歳以上の人のうち、過去1年間に詩吟をした人の割合。",
  "note": "1986年の調査だけにある項目。標本調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000090216",
    "cdCat01": "000",
    "cdCat02": "080",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000090216"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 1986,
    "reason": "社会生活基本調査の次の回から、この項目が調査票に無い。"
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
