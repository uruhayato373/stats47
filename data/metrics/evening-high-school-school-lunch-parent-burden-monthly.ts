import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const eveningHighSchoolSchoolLunchParentBurdenMonthly: MetricConfig = {
  "key": "evening-high-school-school-lunch-parent-burden-monthly",
  "title": "学校給食費の保護者負担額（月額）",
  "subtitle": "夜間定時制高校",
  "description": "夜間定時制高校の完全給食で、保護者が負担する給食費の1か月当たりの平均額。",
  "note": "各年度の値。2021年度までの調査の集計で、食材費相当額を示す2023年度以降の指標とは定義が違う。",
  "unit": "円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348340",
    "cdCat01": "120",
    "cdCat02": "100",
    "cdCat03": "190",
    "displayName": "学校給食実施状況等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348340"
  },
  "denominator": "none",
  "surveyId": "school-lunch-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2018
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
    "isCalculated": false
  },
  "isActive": true
};
