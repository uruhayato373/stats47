import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const japaneseInstructionStudentsSpecialNeeds: MetricConfig = {
  "key": "japanese-instruction-students-special-needs",
  "title": "日本語の指導が必要な特別支援学校の児童生徒数",
  "description": "公立の特別支援学校に在籍し、日本語の指導が必要な児童生徒の数（外国籍と日本国籍の合計）。",
  "note": "公立の学校の値で、各年度の5月1日現在。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003328490",
    "cdTab": "010",
    "cdCat01": "070",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "010",
        "020"
      ]
    },
    "displayName": "日本語指導が必要な児童生徒の受入状況等に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003328490"
  },
  "denominator": "none",
  "surveyId": "japanese-language-instruction-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2014,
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
