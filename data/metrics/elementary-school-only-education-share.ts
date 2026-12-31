import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolOnlyEducationShare: MetricConfig = {
  "key": "elementary-school-only-education-share",
  "title": "最終学歴が小学校の人の割合",
  "description": "15歳以上の卒業者のうち、最終卒業学校が小学校の人の割合。",
  "note": "分母は最終卒業学校が分かる卒業者。在学者、未就学者、最終卒業学校が分からない人は含まない。2020年は分からない人が都市部を中心に多い。中学校を卒業していない人で、戦前の尋常小学校などを卒業した高齢者を含む。2020年調査で小学校と中学校を分けて集計した。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450543",
    "cdCat01": "0",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11"
      ],
      "denominatorCodes": [
        "11",
        "12",
        "13",
        "14",
        "15",
        "16"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450543"
  },
  "denominator": "none",
  "surveyId": "census",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2020,
    "to": 2020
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
