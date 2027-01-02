import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefecturalBoardOfEducationMembersWithTeachingExperience: MetricConfig = {
  "key": "prefectural-board-of-education-members-with-teaching-experience",
  "title": "都道府県の教育委員の数",
  "subtitle": "教職経験あり",
  "description": "都道府県の教育委員会の教育委員のうち、教職の経験がある人の数。",
  "note": "各年5月1日現在。教育行政調査は2年に1回。該当する人がいない都道府県は値が無い。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363895",
    "cdCat01": "00002610",
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363895"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363918",
        "cdCat01": "00002610",
        "displayName": "地方教育費調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "surveyId": "local-education-expense-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2017
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
