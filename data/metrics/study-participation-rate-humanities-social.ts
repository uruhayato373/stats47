import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const studyParticipationRateHumanitiesSocial: MetricConfig = {
  "key": "study-participation-rate-humanities-social",
  "title": "歴史や政治経済を学ぶ人の割合",
  "subtitle": "10歳以上",
  "description": "10歳以上の人のうち、過去1年間に人文・社会科学（歴史・政治・経済など）の学習・研究をした人の割合。",
  "note": "1986・1991・1996年の調査の値。標本調査。1986年と1991年は15歳以上、1996年からは10歳以上が対象。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000091288",
    "cdCat01": "000",
    "cdCat02": "011",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000091288"
  },
  "supplementalSources": [
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090213",
        "cdCat01": "000",
        "cdCat02": "025",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090213"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090655",
        "cdCat01": "000",
        "cdCat02": "011",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090655"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 1996,
    "reason": "平成13年以降の社会生活基本調査の学習・研究の種類に、この項目が無い"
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
