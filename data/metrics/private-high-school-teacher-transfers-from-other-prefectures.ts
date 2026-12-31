import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateHighSchoolTeacherTransfersFromOtherPrefectures: MetricConfig = {
  "key": "private-high-school-teacher-transfers-from-other-prefectures",
  "title": "他の都道府県から私立高校へ転入した教員の数",
  "description": "他の都道府県から私立高校へ転入した本務教員の数。",
  "note": "私立高校の本務教員が対象。調査が対象にした1年度間の異動の数。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003290315",
    "cdCat02": "170",
    "cdCat01": "130",
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003290315"
  },
  "denominator": "none",
  "surveyId": "school-teachers-survey",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003108696",
        "cdCat01": "00000400",
        "cdCat02": "40",
        "cdCat03": "40",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003108696"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066581",
        "cdCat01": "00000400",
        "cdCat02": "40",
        "cdCat03": "40",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066581"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017345",
        "cdCat01": "40",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017345"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2009,
      2013,
      2016
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
