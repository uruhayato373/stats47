import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sportsParticipationRateExerciseStroll: MetricConfig = {
  "key": "sports-participation-rate-exercise-stroll",
  "title": "運動として散歩をする人の割合",
  "subtitle": "過去1年間に一度でも行った人",
  "description": "過去1年間に運動としての散歩をした人の割合。",
  "note": "標本調査。1986年と1991年は15歳以上、1996年は10歳以上が対象。2001年からは「ウォーキング・軽い体操」にまとめられた。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000091282",
    "cdCat01": "000",
    "cdCat02": "040",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000091282"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090207",
        "cdCat01": "000",
        "cdCat02": "060",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090207"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090651",
        "cdCat01": "000",
        "cdCat02": "019",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090651"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 1996,
    "reason": "社会生活基本調査の次の回から、この項目が調査票に無い。"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1986,
      1991,
      1996
    ]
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
