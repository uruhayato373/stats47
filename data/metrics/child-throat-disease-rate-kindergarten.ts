import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childThroatDiseaseRateKindergarten: MetricConfig = {
  "key": "child-throat-disease-rate-kindergarten",
  "title": "口の中やのどに病気や異常がある子どもの割合",
  "subtitle": "幼稚園児（5歳）",
  "description": "健康診断を受けた幼稚園の5歳児のうち、口の中やのど（口腔咽喉頭）に病気や異常がある人の割合（男女計）。",
  "note": "抽出した学校の健康診断から求めた標本調査の値で、県ごとの小さな差は誤差のことがある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003146847",
    "cdCat01": "10",
    "cdCat02": "10",
    "cdCat03": "90",
    "displayName": "学校保健統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003146847"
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
        "statsDataId": "0003107745",
        "cdCat01": "10",
        "cdCat02": "10",
        "cdCat03": "90",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107745"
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
        "statsDataId": "0003069083",
        "cdCat01": "10",
        "cdCat02": "10",
        "cdCat03": "90",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003069083"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
