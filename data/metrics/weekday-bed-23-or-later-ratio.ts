import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const weekdayBed23OrLaterRatio: MetricConfig = {
  "key": "weekday-bed-23-or-later-ratio",
  "title": "平日の夜11時以降に寝る人の割合",
  "description": "平日に就寝した人のうち、就寝時刻が23時以降の人の割合です。",
  "note": "10歳以上を対象にした標本調査の推計値で、時刻は15分ごとの区分を合計しています。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457807",
    "cdTab": "202113A12",
    "cdCat01": "1",
    "cdCat02": "99000",
    "cdCat03": "0",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "14",
        "15",
        "16",
        "17",
        "18",
        "19",
        "20",
        "21",
        "22",
        "23",
        "24",
        "25",
        "26",
        "27",
        "28",
        "29",
        "30",
        "31",
        "32",
        "33",
        "34"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457807"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
