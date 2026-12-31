import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hiredNutritionTeacherCount: MetricConfig = {
  "key": "hired-nutrition-teacher-count",
  "title": "栄養教諭の採用数",
  "description": "幼稚園から高校・特別支援学校までで、栄養教諭として新しく採用された本務教員の数。",
  "note": "国立・公立・私立の幼稚園、こども園、小学校、中学校、高校、中等教育学校、特別支援学校の合計。調査が対象にした1年度間の採用。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259469",
    "cdCat02": "100",
    "cdCat03": "350",
    "cdCat04": "0110",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "100",
        "110",
        "120",
        "130",
        "140",
        "150",
        "170",
        "180",
        "190"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259469"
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
