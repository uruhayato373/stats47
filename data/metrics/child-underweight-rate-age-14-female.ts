import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childUnderweightRateAge14Female: MetricConfig = {
  "key": "child-underweight-rate-age-14-female",
  "title": "やせ傾向の子どもの割合",
  "subtitle": "14歳（中学3年生）・女子",
  "description": "やせ傾向とされた14歳の女子の割合。性別・年齢・身長から求めた標準体重より20%以上軽い場合をやせ傾向とする。",
  "note": "抽出した学校の健康診断から求めた標本調査の値で、県ごとの小さな差は誤差のことがある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003146483",
    "cdCat01": "70",
    "cdCat02": "100",
    "displayName": "学校保健統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003146483"
  },
  "denominator": "none",
  "surveyId": "school-health-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107294",
        "cdCat01": "70",
        "cdCat02": "100",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107294"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010,
        2011,
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061939",
        "cdCat01": "70",
        "cdCat02": "100",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061939"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2019
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
