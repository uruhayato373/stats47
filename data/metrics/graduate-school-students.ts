import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const graduateSchoolStudents: MetricConfig = {
  "key": "graduate-school-students",
  "title": "大学院生の数",
  "description": "大学院（国公私立）の学生の数。",
  "note": "大学・学部の所在地で数える。大学が集まる県ほど大きくなり、県の人の進学率とは別の数字。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003191563",
    "cdCat03": "0000000010",
    "cdCat04": "00000",
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003191563"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003143092",
        "cdCat03": "0000000010",
        "cdCat04": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003143092"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106004",
        "cdCat03": "0000000010",
        "cdCat04": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106004"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066283",
        "cdCat03": "0000000010",
        "cdCat04": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066283"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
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
