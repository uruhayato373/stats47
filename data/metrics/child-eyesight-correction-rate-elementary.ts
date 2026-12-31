import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childEyesightCorrectionRateElementary: MetricConfig = {
  "key": "child-eyesight-correction-rate-elementary",
  "title": "眼鏡やコンタクトで視力を矯正している子どもの割合",
  "subtitle": "小学生",
  "description": "視力の検査を受けた小学生のうち、眼鏡やコンタクトレンズをつけて検査を受けた人の割合。",
  "note": "抽出した学校の健康診断から求めた標本調査の値で、県ごとの小さな差は誤差のことがある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003146849",
    "cdCat01": "10",
    "cdCat02": "15",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "00000600",
        "00000700",
        "00000800",
        "00000900"
      ]
    },
    "displayName": "学校保健統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003146849"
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
        "statsDataId": "0003107703",
        "cdCat01": "10",
        "cdCat02": "15",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "00000600",
            "00000700",
            "00000800",
            "00000900"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107703"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079301",
        "cdCat01": "10",
        "cdCat02": "15",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "00000600",
            "00000700",
            "00000800",
            "00000900"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079301"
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
    "from": 2012,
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
