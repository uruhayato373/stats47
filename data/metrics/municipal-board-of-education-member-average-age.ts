import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalBoardOfEducationMemberAverageAge: MetricConfig = {
  "key": "municipal-board-of-education-member-average-age",
  "title": "市町村の教育委員の平均年齢",
  "description": "市町村の教育委員会の教育委員の平均年齢。",
  "note": "各年5月1日現在。教育行政調査は2年に1回。",
  "unit": "歳",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363881",
    "cdCat01": "00001010",
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363881"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363904",
        "cdCat01": "00001010",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "local-education-expense-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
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
