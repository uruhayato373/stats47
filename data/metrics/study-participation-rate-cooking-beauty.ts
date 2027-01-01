import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const studyParticipationRateCookingBeauty: MetricConfig = {
  "key": "study-participation-rate-cooking-beauty",
  "title": "調理・理容・美容を学ぶ人の割合",
  "subtitle": "過去1年間に一度でも行った人",
  "description": "過去1年間に、学習や研究として調理・理容・美容を学んだ人の割合。",
  "note": "学校の授業や仕事として行うものは含まない。標本調査。1986年と1991年は15歳以上、1996年は10歳以上が対象。1996年を最後に調査の項目から外れた。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000091288",
    "cdCat01": "000",
    "cdCat02": "007",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000091288"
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
        "statsDataId": "0000090213",
        "cdCat01": "000",
        "cdCat02": "021",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090213"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090655",
        "cdCat01": "000",
        "cdCat02": "007",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090655"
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
    "colorScheme": "interpolateGreens",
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
